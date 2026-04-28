const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../db/connection');

const router = express.Router();

// GET /api/members
router.get('/', (req, res) => {
  const db = getDb();
  const { status, section, search } = req.query;

  let sql = 'SELECT * FROM members WHERE 1=1';
  const params = [];

  if (status) {
    sql += ' AND status = ?';
    params.push(status);
  } else {
    sql += ' AND status = ?';
    params.push('active');
  }

  if (section) {
    sql += ' AND section = ?';
    params.push(section);
  }

  if (search) {
    sql += ' AND (name LIKE ? OR nickname LIKE ? OR email LIKE ?)';
    const term = `%${search}%`;
    params.push(term, term, term);
  }

  sql += ' ORDER BY section, name';

  const members = db.prepare(sql).all(...params);
  res.json(members);
});

// GET /api/members/:id
router.get('/:id', (req, res) => {
  const db = getDb();
  const member = db.prepare('SELECT * FROM members WHERE id = ?').get(req.params.id);
  if (!member) return res.status(404).json({ error: 'Member not found' });
  res.json(member);
});

// POST /api/members
router.post('/', (req, res) => {
  try {
    const db = getDb();
    const body = req.body || {};
    const id = uuidv4();
    const { name, nickname, email, phone, section, instrument, seat_preference } = body;

    if (!name) return res.status(400).json({ error: 'Name is required' });

    db.prepare(`
      INSERT INTO members (id, name, nickname, email, phone, section, instrument, seat_preference)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, name, nickname || null, email || null, phone || null, section || null, instrument || null, seat_preference || null);

    const member = db.prepare('SELECT * FROM members WHERE id = ?').get(id);
    res.status(201).json(member);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// PUT /api/members/:id
router.put('/:id', (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM members WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Member not found' });

  const { name, nickname, email, phone, section, instrument, seat_preference, status } = req.body;

  db.prepare(`
    UPDATE members SET
      name = COALESCE(?, name),
      nickname = COALESCE(?, nickname),
      email = COALESCE(?, email),
      phone = COALESCE(?, phone),
      section = COALESCE(?, section),
      instrument = COALESCE(?, instrument),
      seat_preference = COALESCE(?, seat_preference),
      status = COALESCE(?, status),
      updated_at = datetime('now')
    WHERE id = ?
  `).run(
    name ?? null, nickname ?? null, email ?? null, phone ?? null,
    section ?? null, instrument ?? null, seat_preference ?? null,
    status ?? null, req.params.id
  );

  const member = db.prepare('SELECT * FROM members WHERE id = ?').get(req.params.id);
  res.json(member);
});

// DELETE /api/members/:id (soft delete if referenced)
router.delete('/:id', (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM members WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Member not found' });

  const referenced = db.prepare('SELECT id FROM concert_members WHERE member_id = ? LIMIT 1').get(req.params.id);

  if (referenced) {
    db.prepare("UPDATE members SET status = 'inactive', updated_at = datetime('now') WHERE id = ?").run(req.params.id);
    res.json({ message: 'Member marked as inactive (referenced by concerts)' });
  } else {
    db.prepare('DELETE FROM members WHERE id = ?').run(req.params.id);
    res.json({ message: 'Member deleted' });
  }
});

// GET /api/members/sections/list - unique sections
router.get('/sections/list', (req, res) => {
  const db = getDb();
  const sections = db.prepare("SELECT DISTINCT section FROM members WHERE section IS NOT NULL AND status = 'active' ORDER BY section").all();
  res.json(sections.map(s => s.section));
});

// POST /api/members/import - Bulk import
router.post('/import', (req, res) => {
  const db = getDb();
  const { members: rows, decisions } = req.body;

  if (!rows || !Array.isArray(rows) || rows.length === 0) {
    return res.status(400).json({ error: 'members array is required' });
  }

  const result = { inserted: 0, updated: 0, skipped: 0, errors: [] };

  const findByName = db.prepare("SELECT * FROM members WHERE name = ? AND status = 'active'");
  const insertStmt = db.prepare(`
    INSERT INTO members (id, name, nickname, email, phone, section, instrument, seat_preference)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const updateStmt = db.prepare(`
    UPDATE members SET
      nickname = COALESCE(?, nickname),
      email = COALESCE(?, email),
      phone = COALESCE(?, phone),
      section = COALESCE(?, section),
      instrument = COALESCE(?, instrument),
      seat_preference = COALESCE(?, seat_preference),
      updated_at = datetime('now')
    WHERE id = ?
  `);

  const importAll = db.transaction(() => {
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      if (!row.name || !row.name.trim()) {
        result.errors.push({ row: i + 1, error: 'Name is required' });
        continue;
      }

      const name = row.name.trim();
      const existing = findByName.get(name);
      const decision = decisions?.[name];

      if (existing) {
        if (decision === 'update') {
          updateStmt.run(
            row.nickname || null, row.email || null, row.phone || null,
            row.section || null, row.instrument || null, row.seat_preference || null,
            existing.id
          );
          result.updated++;
        } else {
          // Default: skip
          result.skipped++;
        }
      } else {
        insertStmt.run(
          uuidv4(), name,
          row.nickname || null, row.email || null, row.phone || null,
          row.section || null, row.instrument || null, row.seat_preference || null
        );
        result.inserted++;
      }
    }
  });

  try {
    importAll();
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: 'Import failed', details: e.message });
  }
});

// POST /api/members/check-duplicates - Pre-check for duplicates
router.post('/check-duplicates', (req, res) => {
  const db = getDb();
  const { names } = req.body;
  if (!names || !Array.isArray(names)) return res.status(400).json({ error: 'names array required' });

  const findByName = db.prepare("SELECT id, name, section, instrument FROM members WHERE name = ? AND status = 'active'");
  const duplicates = {};
  for (const name of names) {
    const existing = findByName.get(name.trim());
    if (existing) duplicates[name.trim()] = existing;
  }
  res.json(duplicates);
});

module.exports = router;
