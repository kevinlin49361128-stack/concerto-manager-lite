const express = require('express');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');
const archiver = require('archiver');
const { getDb } = require('../db/connection');

const { generateInteractiveHTML } = require('../services/htmlReport');
const router = express.Router();

const EXPORTS_DIR = path.join(__dirname, '..', '..', '..', 'data', 'exports');

// GET /api/export/l1 - Full organization export
router.get('/l1', (req, res) => {
  const db = getDb();

  if (!fs.existsSync(EXPORTS_DIR)) {
    fs.mkdirSync(EXPORTS_DIR, { recursive: true });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `export_L1_${timestamp}.zip`;
  const filePath = path.join(EXPORTS_DIR, filename);

  const output = fs.createWriteStream(filePath);
  const archive = archiver('zip', { zlib: { level: 9 } });

  output.on('close', () => {
    // Log export
    db.prepare('INSERT INTO export_logs (id, type, scope, filename) VALUES (?, ?, ?, ?)').run(uuidv4(), 'L1', 'organization', filename);

    res.download(filePath, filename);
  });

  archive.on('error', (err) => {
    res.status(500).json({ error: 'Export failed', details: err.message });
  });

  archive.pipe(output);

  // Export manifest
  const schemaVersion = db.prepare("SELECT value FROM schema_meta WHERE key = 'schema_version'").get();
  const manifest = {
    export_type: 'L1',
    schema_version: schemaVersion?.value || '1',
    exported_at: new Date().toISOString(),
    app_version: '0.1.0',
  };
  archive.append(JSON.stringify(manifest, null, 2), { name: 'export_manifest.json' });

  // Export organization data
  const members = db.prepare('SELECT * FROM members').all();
  const pieces = db.prepare('SELECT * FROM pieces').all();
  const venues = db.prepare('SELECT * FROM venues').all();
  const venueSpaces = db.prepare('SELECT * FROM venue_spaces').all();
  const venueEntrances = db.prepare('SELECT * FROM venue_entrances').all();

  const organization = { members, pieces, venues, venue_spaces: venueSpaces, venue_entrances: venueEntrances };
  archive.append(JSON.stringify(organization, null, 2), { name: 'organization.json' });

  // Export all concerts
  const concerts = db.prepare('SELECT * FROM concerts').all();
  for (const concert of concerts) {
    const concertData = getFullConcertData(db, concert.id);
    archive.append(JSON.stringify(concertData, null, 2), { name: `concerts/${concert.id}.json` });

    // Include attachments
    const concertUploadsDir = path.join(process.env.CONSERTO_UPLOADS_DIR || path.join(__dirname, '..', '..', 'uploads'), concert.id);
    if (fs.existsSync(concertUploadsDir)) {
      archive.directory(concertUploadsDir, `attachments/${concert.id}`);
    }
  }

  archive.finalize();
});

// GET /api/export/l2/:concertId - Single concert export
router.get('/l2/:concertId', (req, res) => {
  const db = getDb();
  const concert = db.prepare('SELECT * FROM concerts WHERE id = ?').get(req.params.concertId);
  if (!concert) return res.status(404).json({ error: 'Concert not found' });

  if (!fs.existsSync(EXPORTS_DIR)) {
    fs.mkdirSync(EXPORTS_DIR, { recursive: true });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filename = `export_L2_${concert.name}_${timestamp}.zip`;
  const filePath = path.join(EXPORTS_DIR, filename);

  const output = fs.createWriteStream(filePath);
  const archive = archiver('zip', { zlib: { level: 9 } });

  output.on('close', () => {
    db.prepare('INSERT INTO export_logs (id, type, scope, filename) VALUES (?, ?, ?, ?)').run(uuidv4(), 'L2', req.params.concertId, filename);
    res.download(filePath, filename);
  });

  archive.on('error', (err) => {
    res.status(500).json({ error: 'Export failed', details: err.message });
  });

  archive.pipe(output);

  const schemaVersion = db.prepare("SELECT value FROM schema_meta WHERE key = 'schema_version'").get();
  const manifest = {
    export_type: 'L2',
    schema_version: schemaVersion?.value || '1',
    exported_at: new Date().toISOString(),
    concert_id: concert.id,
    concert_name: concert.name,
  };
  archive.append(JSON.stringify(manifest, null, 2), { name: 'export_manifest.json' });

  // Export referenced members and pieces
  const concertMembers = db.prepare('SELECT DISTINCT member_id FROM concert_members WHERE concert_id = ?').all(concert.id);
  const memberIds = concertMembers.map(m => m.member_id);
  const members = memberIds.length > 0
    ? db.prepare(`SELECT * FROM members WHERE id IN (${memberIds.map(() => '?').join(',')})`).all(...memberIds)
    : [];

  const concertPieces = db.prepare('SELECT DISTINCT piece_id FROM concert_pieces WHERE concert_id = ?').all(concert.id);
  const pieceIds = concertPieces.map(p => p.piece_id);
  const pieces = pieceIds.length > 0
    ? db.prepare(`SELECT * FROM pieces WHERE id IN (${pieceIds.map(() => '?').join(',')})`).all(...pieceIds)
    : [];

  archive.append(JSON.stringify({ members, pieces }, null, 2), { name: 'referenced_library.json' });

  const concertData = getFullConcertData(db, concert.id);
  archive.append(JSON.stringify(concertData, null, 2), { name: 'concert.json' });

  const concertUploadsDir = path.join(process.env.CONSERTO_UPLOADS_DIR || path.join(__dirname, '..', '..', 'uploads'), concert.id);
  if (fs.existsSync(concertUploadsDir)) {
    archive.directory(concertUploadsDir, 'attachments');
  }

  archive.finalize();
});

// GET /api/export/l3/:table - CSV export
router.get('/l3/:table', (req, res) => {
  const db = getDb();
  const allowedTables = ['members', 'pieces', 'venues', 'concerts'];

  if (!allowedTables.includes(req.params.table)) {
    return res.status(400).json({ error: `Table must be one of: ${allowedTables.join(', ')}` });
  }

  const rows = db.prepare(`SELECT * FROM ${req.params.table}`).all();

  if (rows.length === 0) {
    return res.status(200).send('');
  }

  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(','),
    ...rows.map(row =>
      headers.map(h => {
        const val = row[h];
        if (val === null || val === undefined) return '';
        const str = String(val);
        if (str.includes(',') || str.includes('"') || str.includes('\n')) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      }).join(',')
    ),
  ].join('\n');

  db.prepare('INSERT INTO export_logs (id, type, scope, filename) VALUES (?, ?, ?, ?)').run(uuidv4(), 'L3', req.params.table, `${req.params.table}.csv`);

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${req.params.table}.csv"`);
  res.send('\uFEFF' + csv); // BOM for Excel Chinese support
});

// GET /api/export/html/:concertId - Interactive query HTML
router.get('/html/:concertId', (req, res) => {
  try {
    const html = generateInteractiveHTML(req.params.concertId);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="query_page.html"`);
    res.send(html);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/export/import - Import L1 or L2
const multerImport = require('multer');
const AdmZip = require('adm-zip');
const uploadImport = multerImport({ storage: multerImport.memoryStorage(), limits: { fileSize: 100 * 1024 * 1024 } });

router.post('/import', uploadImport.single('file'), (req, res) => {
  const db = getDb();
  if (!req.file) return res.status(400).json({ error: 'ZIP file is required' });

  const mode = req.body.mode || 'merge'; // merge | restore

  try {
    const zip = new AdmZip(req.file.buffer);
    const manifestEntry = zip.getEntry('export_manifest.json');
    if (!manifestEntry) return res.status(400).json({ error: 'Invalid archive: missing export_manifest.json' });

    const manifest = JSON.parse(manifestEntry.getData().toString('utf-8'));
    const isL1 = manifest.export_type === 'L1';

    const importData = db.transaction(() => {
      // Restore mode: clear existing data
      if (mode === 'restore') {
        db.exec(`
          DELETE FROM seat_positions; DELETE FROM seating_layouts;
          DELETE FROM transition_events; DELETE FROM transitions;
          DELETE FROM status_matrix; DELETE FROM rehearsal_attendance;
          DELETE FROM rehearsal_pieces; DELETE FROM rehearsal_sessions;
          DELETE FROM concert_member_tags; DELETE FROM concert_tags;
          DELETE FROM attachments; DELETE FROM concert_pieces;
          DELETE FROM concert_members; DELETE FROM concerts;
          DELETE FROM venue_entrances; DELETE FROM venue_spaces;
          DELETE FROM venues; DELETE FROM pieces; DELETE FROM members;
        `);
      }

      // Import organization data (L1 only)
      if (isL1) {
        const orgEntry = zip.getEntry('organization.json');
        if (orgEntry) {
          const org = JSON.parse(orgEntry.getData().toString('utf-8'));
          importRows(db, 'members', org.members || []);
          importRows(db, 'pieces', org.pieces || []);
          importRows(db, 'venues', org.venues || []);
          importRows(db, 'venue_spaces', org.venue_spaces || []);
          importRows(db, 'venue_entrances', org.venue_entrances || []);
        }
      }

      // Import concert data
      if (isL1) {
        const concertEntries = zip.getEntries().filter(e => e.entryName.startsWith('concerts/') && e.entryName.endsWith('.json'));
        for (const entry of concertEntries) {
          const concertData = JSON.parse(entry.getData().toString('utf-8'));
          importConcertData(db, concertData);
        }
      } else {
        // L2: referenced library + single concert
        const refEntry = zip.getEntry('referenced_library.json');
        if (refEntry) {
          const refs = JSON.parse(refEntry.getData().toString('utf-8'));
          importRows(db, 'members', refs.members || []);
          importRows(db, 'pieces', refs.pieces || []);
        }
        const concertEntry = zip.getEntry('concert.json');
        if (concertEntry) {
          const concertData = JSON.parse(concertEntry.getData().toString('utf-8'));
          importConcertData(db, concertData);
        }
      }

      return { type: manifest.export_type, mode };
    });

    const result = importData();
    res.json({ message: 'Import completed', ...result });
  } catch (e) {
    console.error('Import error:', e);
    res.status(500).json({ error: 'Import failed', details: e.message });
  }
});

function importRows(db, table, rows) {
  if (!rows || rows.length === 0) return;
  for (const row of rows) {
    const cols = Object.keys(row);
    const placeholders = cols.map(() => '?').join(',');
    try {
      db.prepare(`INSERT OR IGNORE INTO ${table} (${cols.join(',')}) VALUES (${placeholders})`).run(...cols.map(c => row[c]));
    } catch (e) { /* skip duplicates */ }
  }
}

function importConcertData(db, data) {
  if (data.concert) importRows(db, 'concerts', [data.concert]);
  importRows(db, 'concert_members', data.concert_members || []);
  importRows(db, 'concert_pieces', data.concert_pieces || []);
  importRows(db, 'concert_tags', data.tags || []);
  importRows(db, 'concert_member_tags', data.member_tags || []);
  importRows(db, 'rehearsal_sessions', data.rehearsals || []);
  importRows(db, 'rehearsal_pieces', data.rehearsal_pieces || []);
  importRows(db, 'rehearsal_attendance', data.rehearsal_attendance || []);
  importRows(db, 'transitions', data.transitions || []);
  importRows(db, 'transition_events', data.transition_events || []);
  importRows(db, 'status_matrix', data.status_matrix || []);
  importRows(db, 'seating_layouts', data.seating_layouts || []);
  importRows(db, 'seat_positions', data.seat_positions || []);
}

// Helper: get full concert data
function getFullConcertData(db, concertId) {
  const concert = db.prepare('SELECT * FROM concerts WHERE id = ?').get(concertId);
  const concertMembers = db.prepare('SELECT * FROM concert_members WHERE concert_id = ?').all(concertId);
  const concertPieces = db.prepare('SELECT * FROM concert_pieces WHERE concert_id = ?').all(concertId);
  const tags = db.prepare('SELECT * FROM concert_tags WHERE concert_id = ?').all(concertId);
  const memberTags = db.prepare(`
    SELECT cmt.* FROM concert_member_tags cmt
    JOIN concert_members cm ON cmt.concert_member_id = cm.id
    WHERE cm.concert_id = ?
  `).all(concertId);
  const rehearsals = db.prepare('SELECT * FROM rehearsal_sessions WHERE concert_id = ?').all(concertId);
  const rehearsalPieces = db.prepare(`
    SELECT rp.* FROM rehearsal_pieces rp
    JOIN rehearsal_sessions rs ON rp.session_id = rs.id
    WHERE rs.concert_id = ?
  `).all(concertId);
  const rehearsalAttendance = db.prepare(`
    SELECT ra.* FROM rehearsal_attendance ra
    JOIN rehearsal_sessions rs ON ra.session_id = rs.id
    WHERE rs.concert_id = ?
  `).all(concertId);
  const transitions = db.prepare('SELECT * FROM transitions WHERE concert_id = ?').all(concertId);
  const transitionEvents = db.prepare(`
    SELECT te.* FROM transition_events te
    JOIN transitions t ON te.transition_id = t.id
    WHERE t.concert_id = ?
  `).all(concertId);
  const statusMatrix = db.prepare(`
    SELECT sm.* FROM status_matrix sm
    JOIN concert_members cm ON sm.concert_member_id = cm.id
    WHERE cm.concert_id = ?
  `).all(concertId);
  const seatingLayouts = db.prepare(`
    SELECT sl.* FROM seating_layouts sl
    JOIN concert_pieces cp ON sl.concert_piece_id = cp.id
    WHERE cp.concert_id = ?
  `).all(concertId);
  const seatPositions = db.prepare(`
    SELECT sp.* FROM seat_positions sp
    JOIN seating_layouts sl ON sp.layout_id = sl.id
    JOIN concert_pieces cp ON sl.concert_piece_id = cp.id
    WHERE cp.concert_id = ?
  `).all(concertId);
  const attachments = db.prepare('SELECT * FROM attachments WHERE concert_id = ?').all(concertId);

  return {
    concert,
    concert_members: concertMembers,
    concert_pieces: concertPieces,
    tags,
    member_tags: memberTags,
    rehearsals,
    rehearsal_pieces: rehearsalPieces,
    rehearsal_attendance: rehearsalAttendance,
    transitions,
    transition_events: transitionEvents,
    status_matrix: statusMatrix,
    seating_layouts: seatingLayouts,
    seat_positions: seatPositions,
    attachments,
  };
}

module.exports = router;
