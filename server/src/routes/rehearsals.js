const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../db/connection');

const router = express.Router();

// GET /api/concerts/:concertId/rehearsals
router.get('/:concertId/rehearsals', (req, res) => {
  const db = getDb();
  const sessions = db.prepare(`
    SELECT rs.*, v.name as venue_name
    FROM rehearsal_sessions rs
    LEFT JOIN venues v ON rs.venue_id = v.id
    WHERE rs.concert_id = ?
    ORDER BY rs.date, rs.start_time
  `).all(req.params.concertId);

  const result = sessions.map(s => {
    const pieces = db.prepare(`
      SELECT cp.id, p.title, p.composer
      FROM rehearsal_pieces rp
      JOIN concert_pieces cp ON rp.concert_piece_id = cp.id
      JOIN pieces p ON cp.piece_id = p.id
      WHERE rp.session_id = ?
    `).all(s.id);

    const attendance = db.prepare(`
      SELECT ra.*, m.name, m.section
      FROM rehearsal_attendance ra
      JOIN concert_members cm ON ra.concert_member_id = cm.id
      JOIN members m ON cm.member_id = m.id
      WHERE ra.session_id = ?
    `).all(s.id);

    return { ...s, pieces, attendance };
  });

  res.json(result);
});

// GET /api/concerts/:concertId/rehearsals/:id
router.get('/:concertId/rehearsals/:id', (req, res) => {
  const db = getDb();
  const session = db.prepare('SELECT * FROM rehearsal_sessions WHERE id = ? AND concert_id = ?').get(req.params.id, req.params.concertId);
  if (!session) return res.status(404).json({ error: 'Rehearsal not found' });

  const pieces = db.prepare(`
    SELECT cp.id, p.title, p.composer
    FROM rehearsal_pieces rp
    JOIN concert_pieces cp ON rp.concert_piece_id = cp.id
    JOIN pieces p ON cp.piece_id = p.id
    WHERE rp.session_id = ?
  `).all(session.id);

  const attendance = db.prepare(`
    SELECT ra.*, cm.member_id, m.name, m.section, m.instrument
    FROM rehearsal_attendance ra
    JOIN concert_members cm ON ra.concert_member_id = cm.id
    JOIN members m ON cm.member_id = m.id
    WHERE ra.session_id = ?
    ORDER BY m.section, m.name
  `).all(session.id);

  res.json({ ...session, pieces, attendance });
});

// POST /api/concerts/:concertId/rehearsals
router.post('/:concertId/rehearsals', (req, res) => {
  const db = getDb();
  const id = uuidv4();
  const { type, date, start_time, end_time, venue_id, space_id, notes, piece_ids } = req.body;

  if (!date) return res.status(400).json({ error: 'Date is required' });

  // Conflict detection
  if (start_time && end_time) {
    const conflicts = db.prepare(`
      SELECT * FROM rehearsal_sessions
      WHERE concert_id = ? AND date = ?
      AND start_time < ? AND end_time > ?
    `).all(req.params.concertId, date, end_time, start_time);

    if (conflicts.length > 0) {
      return res.status(409).json({
        error: 'Schedule conflict detected',
        conflicts: conflicts.map(c => ({ id: c.id, type: c.type, start_time: c.start_time, end_time: c.end_time })),
      });
    }
  }

  const insertSession = db.transaction(() => {
    db.prepare(`
      INSERT INTO rehearsal_sessions (id, concert_id, type, date, start_time, end_time, venue_id, space_id, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, req.params.concertId, type || 'tutti', date, start_time || null, end_time || null, venue_id || null, space_id || null, notes || null);

    if (piece_ids && piece_ids.length > 0) {
      const insertPiece = db.prepare('INSERT INTO rehearsal_pieces (session_id, concert_piece_id) VALUES (?, ?)');
      for (const pieceId of piece_ids) {
        insertPiece.run(id, pieceId);
      }
    }
  });

  insertSession();

  const session = db.prepare('SELECT * FROM rehearsal_sessions WHERE id = ?').get(id);
  res.status(201).json(session);
});

// PUT /api/concerts/:concertId/rehearsals/:id
router.put('/:concertId/rehearsals/:id', (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM rehearsal_sessions WHERE id = ? AND concert_id = ?').get(req.params.id, req.params.concertId);
  if (!existing) return res.status(404).json({ error: 'Rehearsal not found' });

  const { type, date, start_time, end_time, venue_id, space_id, notes, piece_ids } = req.body;

  const updateSession = db.transaction(() => {
    db.prepare(`
      UPDATE rehearsal_sessions SET
        type = COALESCE(?, type),
        date = COALESCE(?, date),
        start_time = COALESCE(?, start_time),
        end_time = COALESCE(?, end_time),
        venue_id = COALESCE(?, venue_id),
        space_id = COALESCE(?, space_id),
        notes = COALESCE(?, notes),
        updated_at = datetime('now')
      WHERE id = ?
    `).run(type ?? null, date ?? null, start_time ?? null, end_time ?? null, venue_id ?? null, space_id ?? null, notes ?? null, req.params.id);

    if (piece_ids !== undefined) {
      db.prepare('DELETE FROM rehearsal_pieces WHERE session_id = ?').run(req.params.id);
      if (piece_ids.length > 0) {
        const insertPiece = db.prepare('INSERT INTO rehearsal_pieces (session_id, concert_piece_id) VALUES (?, ?)');
        for (const pieceId of piece_ids) {
          insertPiece.run(req.params.id, pieceId);
        }
      }
    }
  });

  updateSession();

  const session = db.prepare('SELECT * FROM rehearsal_sessions WHERE id = ?').get(req.params.id);
  res.json(session);
});

// DELETE /api/concerts/:concertId/rehearsals/:id
router.delete('/:concertId/rehearsals/:id', (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM rehearsal_sessions WHERE id = ? AND concert_id = ?').run(req.params.id, req.params.concertId);
  res.json({ message: 'Rehearsal deleted' });
});

// ---- Attendance ----

// PUT /api/concerts/:concertId/rehearsals/:sessionId/attendance
router.put('/:concertId/rehearsals/:sessionId/attendance', (req, res) => {
  const db = getDb();
  const { attendance } = req.body; // array of { concert_member_id, status }

  if (!attendance || !Array.isArray(attendance)) {
    return res.status(400).json({ error: 'attendance array is required' });
  }

  const upsert = db.prepare(`
    INSERT INTO rehearsal_attendance (session_id, concert_member_id, status)
    VALUES (?, ?, ?)
    ON CONFLICT(session_id, concert_member_id) DO UPDATE SET status = excluded.status
  `);

  const updateAll = db.transaction(() => {
    for (const a of attendance) {
      upsert.run(req.params.sessionId, a.concert_member_id, a.status);
    }
  });

  updateAll();
  res.json({ message: 'Attendance updated' });
});

module.exports = router;
