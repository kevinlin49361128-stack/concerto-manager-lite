const cron = require('node-cron');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const archiver = require('archiver');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../db/connection');

// In Electron, use userData dir; otherwise use project-relative path
const BACKUP_DIR = process.env.CONSERTO_DATA_DIR
  ? path.join(process.env.CONSERTO_DATA_DIR, 'backups')
  : path.join(__dirname, '..', '..', '..', 'data', 'backups');
const MAX_BACKUPS = 10;

// Encryption helpers
function encryptBuffer(buffer, password) {
  const salt = crypto.randomBytes(16);
  const key = crypto.scryptSync(password, salt, 32);
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);
  const tag = cipher.getAuthTag();
  // Format: salt(16) + iv(16) + tag(16) + encrypted
  return Buffer.concat([salt, iv, tag, encrypted]);
}

function decryptBuffer(buffer, password) {
  const salt = buffer.subarray(0, 16);
  const iv = buffer.subarray(16, 32);
  const tag = buffer.subarray(32, 48);
  const encrypted = buffer.subarray(48);
  const key = crypto.scryptSync(password, salt, 32);
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]);
}

function createBackup() {
  const db = getDb();

  if (!fs.existsSync(BACKUP_DIR)) {
    fs.mkdirSync(BACKUP_DIR, { recursive: true });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `backup_${timestamp}.zip`;
  const filePath = path.join(BACKUP_DIR, filename);

  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(filePath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    output.on('close', () => {
      const encKey = process.env.BACKUP_ENCRYPTION_KEY;
      let finalFilename = filename;
      let finalSize = archive.pointer();

      if (encKey) {
        try {
          const plain = fs.readFileSync(filePath);
          const encrypted = encryptBuffer(plain, encKey);
          const encFilename = filename.replace('.zip', '.zip.enc');
          const encPath = path.join(BACKUP_DIR, encFilename);
          fs.writeFileSync(encPath, encrypted);
          fs.unlinkSync(filePath); // Remove unencrypted
          finalFilename = encFilename;
          finalSize = encrypted.length;
          console.log(`Backup created (encrypted): ${encFilename} (${finalSize} bytes)`);
        } catch (e) {
          console.error('Backup encryption failed, keeping unencrypted:', e.message);
          console.log(`Backup created: ${filename} (${archive.pointer()} bytes)`);
        }
      } else {
        console.log(`Backup created: ${filename} (${archive.pointer()} bytes)`);
      }

      // Log to DB
      try {
        db.prepare('INSERT INTO export_logs (id, type, scope, filename) VALUES (?, ?, ?, ?)').run(uuidv4(), 'BACKUP', 'auto', finalFilename);
      } catch (e) { /* ignore */ }

      // Cleanup old backups
      cleanupOldBackups();

      resolve({ filename: finalFilename, size: finalSize });
    });

    archive.on('error', (err) => {
      console.error('Backup failed:', err);
      reject(err);
    });

    archive.pipe(output);

    // Export manifest
    const manifest = {
      export_type: 'L1',
      schema_version: '1',
      exported_at: new Date().toISOString(),
      app_version: '0.1.0',
      backup_type: 'auto',
    };
    archive.append(JSON.stringify(manifest, null, 2), { name: 'export_manifest.json' });

    // Organization data
    const members = db.prepare('SELECT * FROM members').all();
    const pieces = db.prepare('SELECT * FROM pieces').all();
    const venues = db.prepare('SELECT * FROM venues').all();
    const venueSpaces = db.prepare('SELECT * FROM venue_spaces').all();
    const venueEntrances = db.prepare('SELECT * FROM venue_entrances').all();
    archive.append(JSON.stringify({ members, pieces, venues, venue_spaces: venueSpaces, venue_entrances: venueEntrances }, null, 2), { name: 'organization.json' });

    // Concerts
    const concerts = db.prepare('SELECT * FROM concerts').all();
    for (const concert of concerts) {
      const concertData = getFullConcertData(db, concert.id);
      archive.append(JSON.stringify(concertData, null, 2), { name: `concerts/${concert.id}.json` });
    }

    archive.finalize();
  });
}

function getFullConcertData(db, concertId) {
  return {
    concert: db.prepare('SELECT * FROM concerts WHERE id = ?').get(concertId),
    concert_members: db.prepare('SELECT * FROM concert_members WHERE concert_id = ?').all(concertId),
    concert_pieces: db.prepare('SELECT * FROM concert_pieces WHERE concert_id = ?').all(concertId),
    tags: db.prepare('SELECT * FROM concert_tags WHERE concert_id = ?').all(concertId),
    member_tags: db.prepare('SELECT cmt.* FROM concert_member_tags cmt JOIN concert_members cm ON cmt.concert_member_id = cm.id WHERE cm.concert_id = ?').all(concertId),
    rehearsals: db.prepare('SELECT * FROM rehearsal_sessions WHERE concert_id = ?').all(concertId),
    rehearsal_pieces: db.prepare('SELECT rp.* FROM rehearsal_pieces rp JOIN rehearsal_sessions rs ON rp.session_id = rs.id WHERE rs.concert_id = ?').all(concertId),
    rehearsal_attendance: db.prepare('SELECT ra.* FROM rehearsal_attendance ra JOIN rehearsal_sessions rs ON ra.session_id = rs.id WHERE rs.concert_id = ?').all(concertId),
    transitions: db.prepare('SELECT * FROM transitions WHERE concert_id = ?').all(concertId),
    transition_events: db.prepare('SELECT te.* FROM transition_events te JOIN transitions t ON te.transition_id = t.id WHERE t.concert_id = ?').all(concertId),
    status_matrix: db.prepare('SELECT sm.* FROM status_matrix sm JOIN concert_members cm ON sm.concert_member_id = cm.id WHERE cm.concert_id = ?').all(concertId),
    seating_layouts: db.prepare('SELECT sl.* FROM seating_layouts sl JOIN concert_pieces cp ON sl.concert_piece_id = cp.id WHERE cp.concert_id = ?').all(concertId),
    seat_positions: db.prepare('SELECT sp.* FROM seat_positions sp JOIN seating_layouts sl ON sp.layout_id = sl.id JOIN concert_pieces cp ON sl.concert_piece_id = cp.id WHERE cp.concert_id = ?').all(concertId),
    attachments: db.prepare('SELECT * FROM attachments WHERE concert_id = ?').all(concertId),
  };
}

function cleanupOldBackups() {
  try {
    const files = fs.readdirSync(BACKUP_DIR)
      .filter(f => f.startsWith('backup_') && (f.endsWith('.zip') || f.endsWith('.zip.enc')))
      .sort()
      .reverse();

    if (files.length > MAX_BACKUPS) {
      for (const file of files.slice(MAX_BACKUPS)) {
        fs.unlinkSync(path.join(BACKUP_DIR, file));
        console.log(`Old backup deleted: ${file}`);
      }
    }
  } catch (e) { /* ignore */ }
}

function listBackups() {
  if (!fs.existsSync(BACKUP_DIR)) return [];
  return fs.readdirSync(BACKUP_DIR)
    .filter(f => f.startsWith('backup_') && (f.endsWith('.zip') || f.endsWith('.zip.enc')))
    .sort()
    .reverse()
    .map(filename => {
      const stat = fs.statSync(path.join(BACKUP_DIR, filename));
      return { filename, size: stat.size, created: stat.birthtime };
    });
}

function startAutoBackup() {
  // Weekly backup: every Sunday at 3:00 AM
  cron.schedule('0 3 * * 0', async () => {
    console.log('Running weekly auto backup...');
    try {
      await createBackup();
    } catch (e) {
      console.error('Auto backup failed:', e);
    }
  });
  console.log('Auto backup scheduled: every Sunday at 3:00 AM');
}

module.exports = { createBackup, listBackups, startAutoBackup, decryptBuffer };
