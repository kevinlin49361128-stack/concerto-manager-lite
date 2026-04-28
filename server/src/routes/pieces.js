const express = require('express');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../db/connection');

const router = express.Router();

// GET /api/pieces
router.get('/', (req, res) => {
  const db = getDb();
  const { status, search } = req.query;

  let sql = 'SELECT * FROM pieces WHERE 1=1';
  const params = [];

  if (status) {
    sql += ' AND status = ?';
    params.push(status);
  } else {
    sql += ' AND status = ?';
    params.push('active');
  }

  if (search) {
    sql += ' AND (title LIKE ? OR composer LIKE ?)';
    const term = `%${search}%`;
    params.push(term, term);
  }

  sql += ' ORDER BY composer, title';

  const pieces = db.prepare(sql).all(...params);
  res.json(pieces.map(p => ({
    ...p,
    movements_json: JSON.parse(p.movements_json || '[]'),
    standard_instrumentation_json: JSON.parse(p.standard_instrumentation_json || '{}'),
  })));
});

// GET /api/pieces/:id
router.get('/:id', (req, res) => {
  const db = getDb();
  const piece = db.prepare('SELECT * FROM pieces WHERE id = ?').get(req.params.id);
  if (!piece) return res.status(404).json({ error: 'Piece not found' });

  res.json({
    ...piece,
    movements_json: JSON.parse(piece.movements_json || '[]'),
    standard_instrumentation_json: JSON.parse(piece.standard_instrumentation_json || '{}'),
  });
});

// POST /api/pieces
router.post('/', (req, res) => {
  try {
    const db = getDb();
    const body = req.body || {};
    const id = uuidv4();
    const { title, composer, catalog_number, movements_json, standard_instrumentation_json, duration_minutes, notes } = body;

    if (!title) return res.status(400).json({ error: 'Title is required' });

    db.prepare(`
      INSERT INTO pieces (id, title, composer, catalog_number, movements_json, standard_instrumentation_json, duration_minutes, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, title, composer || null, catalog_number || null,
      JSON.stringify(movements_json || []),
      JSON.stringify(standard_instrumentation_json || {}),
      duration_minutes || null, notes || null
    );

    const piece = db.prepare('SELECT * FROM pieces WHERE id = ?').get(id);
    res.status(201).json({
      ...piece,
      movements_json: JSON.parse(piece.movements_json || '[]'),
      standard_instrumentation_json: JSON.parse(piece.standard_instrumentation_json || '{}'),
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// PUT /api/pieces/:id
router.put('/:id', (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM pieces WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Piece not found' });

  const { title, composer, catalog_number, movements_json, standard_instrumentation_json, duration_minutes, notes, status } = req.body;

  db.prepare(`
    UPDATE pieces SET
      title = COALESCE(?, title),
      composer = COALESCE(?, composer),
      catalog_number = COALESCE(?, catalog_number),
      movements_json = COALESCE(?, movements_json),
      standard_instrumentation_json = COALESCE(?, standard_instrumentation_json),
      duration_minutes = COALESCE(?, duration_minutes),
      notes = COALESCE(?, notes),
      status = COALESCE(?, status),
      updated_at = datetime('now')
    WHERE id = ?
  `).run(
    title ?? null, composer ?? null, catalog_number ?? null,
    movements_json ? JSON.stringify(movements_json) : null,
    standard_instrumentation_json ? JSON.stringify(standard_instrumentation_json) : null,
    duration_minutes ?? null, notes ?? null, status ?? null,
    req.params.id
  );

  const piece = db.prepare('SELECT * FROM pieces WHERE id = ?').get(req.params.id);
  res.json({
    ...piece,
    movements_json: JSON.parse(piece.movements_json || '[]'),
    standard_instrumentation_json: JSON.parse(piece.standard_instrumentation_json || '{}'),
  });
});

// DELETE /api/pieces/:id
router.delete('/:id', (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM pieces WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Piece not found' });

  const referenced = db.prepare('SELECT id FROM concert_pieces WHERE piece_id = ? LIMIT 1').get(req.params.id);

  if (referenced) {
    db.prepare("UPDATE pieces SET status = 'inactive', updated_at = datetime('now') WHERE id = ?").run(req.params.id);
    res.json({ message: 'Piece marked as inactive (referenced by concerts)' });
  } else {
    db.prepare('DELETE FROM pieces WHERE id = ?').run(req.params.id);
    res.json({ message: 'Piece deleted' });
  }
});

// POST /api/pieces/seed - Load seed data (classical music library)
router.post('/seed', (req, res) => {
  let db;
  try {
    db = getDb();
  } catch (e) {
    return res.status(500).json({ error: `DB init failed: ${e.message}` });
  }

  // Prefer extraResources path (always a real file, never inside asar)
  // so require() is guaranteed to work in all packaging scenarios.
  let SEED_PIECES;
  const extraPath = process.resourcesPath
    ? path.join(process.resourcesPath, 'server', 'src', 'db', 'seedPieces.js')
    : null;

  try {
    if (extraPath && require('fs').existsSync(extraPath)) {
      SEED_PIECES = require(extraPath);
    } else {
      SEED_PIECES = require('../db/seedPieces');
    }
  } catch (e) {
    return res.status(500).json({ error: `Seed data not found: ${e.message}` });
  }

  const existing = db.prepare('SELECT COUNT(*) as count FROM pieces').get().count;

  const insert = db.prepare(`
    INSERT OR IGNORE INTO pieces (id, title, composer, catalog_number, movements_json, duration_minutes)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  // Extract catalog number from title (Op., BWV, K., RV, etc.)
  function extractCatalog(title) {
    const patterns = [
      /,?\s*(Op\.\s*\d+[a-z]?)/i,
      /,?\s*(BWV\s*\d+)/i,
      /,?\s*(K\.\s*\d+)/i,
      /,?\s*(RV\s*\d+)/i,
      /,?\s*(HWV\s*\d+)/i,
      /,?\s*(D\.\s*\d+)/i,
      /,?\s*(WWV\s*\d+)/i,
      /,?\s*(WAB\s*\d+)/i,
      /,?\s*(TrV\s*\d+)/i,
      /,?\s*(Sz\.\s*\d+)/i,
      /,?\s*(S\.\s*\d+)/i,
      /,?\s*(BV\s*\d+)/i,
      /,?\s*(Hob\.\s*[\w/:]+\d+)/i,
      /,?\s*(BB\s*\d+)/i,
      /,?\s*(CNW\s*\d+)/i,
      /,?\s*(WoO\s*\d+)/i,
      /,?\s*(TH\s*\d+)/i,
    ];
    for (const re of patterns) {
      const m = title.match(re);
      if (m) return m[1].trim();
    }
    return null;
  }

  let inserted = 0;
  const seedAll = db.transaction(() => {
    for (const p of SEED_PIECES) {
      const id = uuidv4();
      try {
        insert.run(id, p.title, p.composer, extractCatalog(p.title), JSON.stringify(p.movements || []), p.duration_minutes || null);
        inserted++;
      } catch (e) { /* skip */ }
    }
  });

  try {
    seedAll();
  } catch (e) {
    return res.status(500).json({ error: `Seed failed: ${e.message}` });
  }
  res.json({ message: `Seed complete. ${inserted} pieces added (${existing} existed before).`, inserted, total_seed: SEED_PIECES.length });
});

module.exports = router;
