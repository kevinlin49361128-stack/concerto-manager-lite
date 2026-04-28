const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../db/connection');

const router = express.Router();

// GET /api/concerts/:concertId/seating-all  — all pieces' seating for exports
router.get('/:concertId/seating-all', (req, res) => {
  const db = getDb();

  const pieces = db.prepare(`
    SELECT cp.id as concert_piece_id, cp.order_index, p.title, p.composer
    FROM concert_pieces cp JOIN pieces p ON cp.piece_id = p.id
    WHERE cp.concert_id = ? ORDER BY cp.order_index
  `).all(req.params.concertId);

  const result = pieces.map(piece => {
    const layout = db.prepare('SELECT * FROM seating_layouts WHERE concert_piece_id = ?').get(piece.concert_piece_id);
    if (!layout) return { ...piece, stands: [], positions: [], conductor: null };

    const config = JSON.parse(layout.config_json || '{}');
    const positions = db.prepare(`
      SELECT sp.*, m.name, m.section, m.instrument
      FROM seat_positions sp
      JOIN concert_members cm ON sp.concert_member_id = cm.id
      JOIN members m ON cm.member_id = m.id
      WHERE sp.layout_id = ?
      ORDER BY m.section, m.name
    `).all(layout.id);

    return {
      ...piece,
      stands: config.stands || [],
      conductor: config.conductor || null,
      polygon: config.polygon || null,
      positions,
    };
  });

  res.json(result);
});

// GET /api/concerts/:concertId/seating/:concertPieceId
router.get('/:concertId/seating/:concertPieceId', (req, res) => {
  const db = getDb();

  let layout = db.prepare('SELECT * FROM seating_layouts WHERE concert_piece_id = ?').get(req.params.concertPieceId);

  if (!layout) {
    return res.json({ layout: null, positions: [] });
  }

  const positions = db.prepare(`
    SELECT sp.*, m.name, m.section, m.instrument
    FROM seat_positions sp
    JOIN concert_members cm ON sp.concert_member_id = cm.id
    JOIN members m ON cm.member_id = m.id
    WHERE sp.layout_id = ?
    ORDER BY m.section, m.name
  `).all(layout.id);

  res.json({
    layout: { ...layout, config_json: JSON.parse(layout.config_json || '{}') },
    positions,
  });
});

// PUT /api/concerts/:concertId/seating/:concertPieceId
router.put('/:concertId/seating/:concertPieceId', (req, res) => {
  const db = getDb();
  const { positions, config_json } = req.body;

  const saveLayout = db.transaction(() => {
    let layout = db.prepare('SELECT * FROM seating_layouts WHERE concert_piece_id = ?').get(req.params.concertPieceId);

    if (!layout) {
      const layoutId = uuidv4();
      db.prepare('INSERT INTO seating_layouts (id, concert_piece_id, config_json) VALUES (?, ?, ?)').run(layoutId, req.params.concertPieceId, JSON.stringify(config_json || {}));
      layout = { id: layoutId };
    } else if (config_json) {
      db.prepare('UPDATE seating_layouts SET config_json = ? WHERE id = ?').run(JSON.stringify(config_json), layout.id);
    }

    if (positions && Array.isArray(positions)) {
      // Clear existing positions
      db.prepare('DELETE FROM seat_positions WHERE layout_id = ?').run(layout.id);

      const insert = db.prepare(`
        INSERT INTO seat_positions (id, layout_id, concert_member_id, x, y, z_index, locked)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);

      for (const pos of positions) {
        insert.run(
          pos.id || uuidv4(), layout.id, pos.concert_member_id,
          pos.x, pos.y, pos.z_index || 0, pos.locked ? 1 : 0
        );
      }
    }

    return layout.id;
  });

  const layoutId = saveLayout();

  const savedPositions = db.prepare(`
    SELECT sp.*, m.name, m.section
    FROM seat_positions sp
    JOIN concert_members cm ON sp.concert_member_id = cm.id
    JOIN members m ON cm.member_id = m.id
    WHERE sp.layout_id = ?
  `).all(layoutId);

  res.json({ layout_id: layoutId, positions: savedPositions });
});

// POST /api/concerts/:concertId/seating/:concertPieceId/copy-from/:sourcePieceId
router.post('/:concertId/seating/:concertPieceId/copy-from/:sourcePieceId', (req, res) => {
  const db = getDb();

  const sourceLayout = db.prepare('SELECT * FROM seating_layouts WHERE concert_piece_id = ?').get(req.params.sourcePieceId);
  if (!sourceLayout) return res.status(404).json({ error: 'Source layout not found' });

  const sourcePositions = db.prepare('SELECT * FROM seat_positions WHERE layout_id = ?').all(sourceLayout.id);

  const copyLayout = db.transaction(() => {
    // Remove existing layout for target
    const existingLayout = db.prepare('SELECT id FROM seating_layouts WHERE concert_piece_id = ?').get(req.params.concertPieceId);
    if (existingLayout) {
      db.prepare('DELETE FROM seat_positions WHERE layout_id = ?').run(existingLayout.id);
      db.prepare('DELETE FROM seating_layouts WHERE id = ?').run(existingLayout.id);
    }

    const newLayoutId = uuidv4();
    db.prepare('INSERT INTO seating_layouts (id, concert_piece_id, config_json) VALUES (?, ?, ?)').run(newLayoutId, req.params.concertPieceId, sourceLayout.config_json);

    const insert = db.prepare('INSERT INTO seat_positions (id, layout_id, concert_member_id, x, y, z_index, locked) VALUES (?, ?, ?, ?, ?, ?, ?)');
    for (const pos of sourcePositions) {
      insert.run(uuidv4(), newLayoutId, pos.concert_member_id, pos.x, pos.y, pos.z_index, pos.locked);
    }

    return newLayoutId;
  });

  const layoutId = copyLayout();
  res.status(201).json({ layout_id: layoutId, message: 'Layout copied' });
});

module.exports = router;
