const express = require('express');
const { getDb } = require('../db/connection');

const router = express.Router();

// GET /api/concerts/:concertId/status-matrix
router.get('/:concertId/status-matrix', (req, res) => {
  const db = getDb();

  const matrix = db.prepare(`
    SELECT sm.*, m.name as member_name, m.section, p.title as piece_title, cp.order_index
    FROM status_matrix sm
    JOIN concert_members cm ON sm.concert_member_id = cm.id
    JOIN members m ON cm.member_id = m.id
    JOIN concert_pieces cp ON sm.concert_piece_id = cp.id
    JOIN pieces p ON cp.piece_id = p.id
    WHERE cm.concert_id = ?
    ORDER BY m.section, m.name, cp.order_index
  `).all(req.params.concertId);

  res.json(matrix);
});

// PUT /api/concerts/:concertId/status-matrix
router.put('/:concertId/status-matrix', (req, res) => {
  const db = getDb();
  const { entries } = req.body; // array of { concert_member_id, concert_piece_id, status }

  if (!entries || !Array.isArray(entries)) {
    return res.status(400).json({ error: 'entries array is required' });
  }

  const upsert = db.prepare(`
    INSERT INTO status_matrix (concert_member_id, concert_piece_id, status)
    VALUES (?, ?, ?)
    ON CONFLICT(concert_member_id, concert_piece_id) DO UPDATE SET status = excluded.status
  `);

  const updateAll = db.transaction(() => {
    for (const e of entries) {
      upsert.run(e.concert_member_id, e.concert_piece_id, e.status);
    }
  });

  updateAll();
  res.json({ message: 'Status matrix updated' });
});

// PUT /api/concerts/:concertId/status-matrix/bulk
router.put('/:concertId/status-matrix/bulk', (req, res) => {
  const db = getDb();
  const { concert_piece_id, status, concert_member_ids } = req.body;

  if (!concert_piece_id || !status || !concert_member_ids) {
    return res.status(400).json({ error: 'concert_piece_id, status, and concert_member_ids are required' });
  }

  const upsert = db.prepare(`
    INSERT INTO status_matrix (concert_member_id, concert_piece_id, status)
    VALUES (?, ?, ?)
    ON CONFLICT(concert_member_id, concert_piece_id) DO UPDATE SET status = excluded.status
  `);

  const updateBulk = db.transaction(() => {
    for (const memberId of concert_member_ids) {
      upsert.run(memberId, concert_piece_id, status);
    }
  });

  updateBulk();
  res.json({ message: 'Bulk status updated' });
});

// GET /api/concerts/:concertId/personal-schedule/:concertMemberId
router.get('/:concertId/personal-schedule/:concertMemberId', (req, res) => {
  const db = getDb();

  const concert = db.prepare('SELECT * FROM concerts WHERE id = ?').get(req.params.concertId);
  if (!concert) return res.status(404).json({ error: 'Concert not found' });

  const member = db.prepare(`
    SELECT cm.*, m.name, m.section, m.instrument
    FROM concert_members cm JOIN members m ON cm.member_id = m.id
    WHERE cm.id = ?
  `).get(req.params.concertMemberId);
  if (!member) return res.status(404).json({ error: 'Concert member not found' });

  // Get all pieces in order
  const pieces = db.prepare(`
    SELECT cp.*, p.title, p.composer, p.duration_minutes
    FROM concert_pieces cp JOIN pieces p ON cp.piece_id = p.id
    WHERE cp.concert_id = ?
    ORDER BY cp.order_index
  `).all(req.params.concertId);

  // Get status for each piece
  const statuses = db.prepare(`
    SELECT sm.concert_piece_id, sm.status
    FROM status_matrix sm
    WHERE sm.concert_member_id = ?
  `).all(req.params.concertMemberId);

  const statusMap = {};
  for (const s of statuses) {
    statusMap[s.concert_piece_id] = s.status;
  }

  // Get transitions
  const transitions = db.prepare(`
    SELECT t.*, te.*
    FROM transitions t
    LEFT JOIN transition_events te ON te.transition_id = t.id AND te.concert_member_id = ?
    WHERE t.concert_id = ?
    ORDER BY t.from_piece_id
  `).all(req.params.concertMemberId, req.params.concertId);

  // Build timeline
  let cumulativeMinutes = 0;
  const startTime = concert.performance_start_time;
  const timeline = [];

  for (let i = 0; i < pieces.length; i++) {
    const piece = pieces[i];
    const status = statusMap[piece.id] || 'not_required';

    timeline.push({
      type: 'piece',
      piece_id: piece.id,
      title: piece.title,
      composer: piece.composer,
      status,
      start_offset_minutes: cumulativeMinutes,
      duration_minutes: piece.duration_minutes || 0,
    });

    cumulativeMinutes += piece.duration_minutes || 0;

    // Add transition if not last piece
    if (i < pieces.length - 1) {
      const transition = transitions.find(t => t.from_piece_id === piece.id);
      if (transition) {
        const transitionMinutes = (transition.estimated_duration_seconds || 120) / 60;
        timeline.push({
          type: 'transition',
          from_piece: piece.title,
          to_piece: pieces[i + 1].title,
          start_offset_minutes: cumulativeMinutes,
          duration_minutes: transitionMinutes,
          events: transition.description ? [{ type: transition.type, description: transition.description }] : [],
        });
        cumulativeMinutes += transitionMinutes;
      }
    }
  }

  res.json({
    member,
    concert: { id: concert.id, name: concert.name, date: concert.date, performance_start_time: startTime },
    timeline,
    total_duration_minutes: cumulativeMinutes,
  });
});

module.exports = router;
