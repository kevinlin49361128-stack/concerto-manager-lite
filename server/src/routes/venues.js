const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../db/connection');

const router = express.Router();

// GET /api/venues
router.get('/', (req, res) => {
  const db = getDb();
  const { status, search } = req.query;

  let sql = 'SELECT * FROM venues WHERE 1=1';
  const params = [];

  if (status) {
    sql += ' AND status = ?';
    params.push(status);
  } else {
    sql += ' AND status = ?';
    params.push('active');
  }

  if (search) {
    sql += ' AND (name LIKE ? OR address LIKE ?)';
    const term = `%${search}%`;
    params.push(term, term);
  }

  sql += ' ORDER BY name';

  const venues = db.prepare(sql).all(...params);

  // Attach spaces and entrances
  const result = venues.map(v => {
    const spaces = db.prepare('SELECT * FROM venue_spaces WHERE venue_id = ?').all(v.id);
    const spacesWithEntrances = spaces.map(s => {
      const entrances = db.prepare('SELECT * FROM venue_entrances WHERE space_id = ?').all(s.id);
      return { ...s, config_json: JSON.parse(s.config_json || '{}'), entrances };
    });
    return { ...v, spaces: spacesWithEntrances };
  });

  res.json(result);
});

// GET /api/venues/:id
router.get('/:id', (req, res) => {
  const db = getDb();
  const venue = db.prepare('SELECT * FROM venues WHERE id = ?').get(req.params.id);
  if (!venue) return res.status(404).json({ error: 'Venue not found' });

  const spaces = db.prepare('SELECT * FROM venue_spaces WHERE venue_id = ?').all(venue.id);
  const spacesWithEntrances = spaces.map(s => {
    const entrances = db.prepare('SELECT * FROM venue_entrances WHERE space_id = ?').all(s.id);
    return { ...s, config_json: JSON.parse(s.config_json || '{}'), entrances };
  });

  res.json({ ...venue, spaces: spacesWithEntrances });
});

// POST /api/venues
router.post('/', (req, res) => {
  const db = getDb();
  const id = uuidv4();
  const { name, address, notes, spaces } = req.body;

  if (!name) return res.status(400).json({ error: 'Name is required' });

  const insertVenue = db.transaction(() => {
    db.prepare('INSERT INTO venues (id, name, address, notes) VALUES (?, ?, ?, ?)').run(id, name, address || null, notes || null);

    if (spaces && spaces.length > 0) {
      for (const space of spaces) {
        const spaceId = uuidv4();
        db.prepare(`
          INSERT INTO venue_spaces (id, venue_id, name, type, width, height, config_json)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(spaceId, id, space.name, space.type || 'stage_only', space.width || 800, space.height || 600, JSON.stringify(space.config_json || {}));

        if (space.entrances) {
          for (const entrance of space.entrances) {
            db.prepare(`
              INSERT INTO venue_entrances (id, space_id, label, position_x, position_y, type)
              VALUES (?, ?, ?, ?, ?, ?)
            `).run(uuidv4(), spaceId, entrance.label, entrance.position_x || 0, entrance.position_y || 0, entrance.type || 'left');
          }
        }
      }
    }
  });

  insertVenue();

  const venue = db.prepare('SELECT * FROM venues WHERE id = ?').get(id);
  const venueSpaces = db.prepare('SELECT * FROM venue_spaces WHERE venue_id = ?').all(id);
  res.status(201).json({ ...venue, spaces: venueSpaces });
});

// PUT /api/venues/:id
router.put('/:id', (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM venues WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Venue not found' });

  const { name, address, notes, status } = req.body;

  db.prepare(`
    UPDATE venues SET
      name = COALESCE(?, name),
      address = COALESCE(?, address),
      notes = COALESCE(?, notes),
      status = COALESCE(?, status),
      updated_at = datetime('now')
    WHERE id = ?
  `).run(name ?? null, address ?? null, notes ?? null, status ?? null, req.params.id);

  const venue = db.prepare('SELECT * FROM venues WHERE id = ?').get(req.params.id);
  res.json(venue);
});

// POST /api/venues/:id/spaces
router.post('/:id/spaces', (req, res) => {
  const db = getDb();
  const venue = db.prepare('SELECT * FROM venues WHERE id = ?').get(req.params.id);
  if (!venue) return res.status(404).json({ error: 'Venue not found' });

  const spaceId = uuidv4();
  const { name, type, width, height, config_json, entrances } = req.body;

  const insertSpace = db.transaction(() => {
    db.prepare(`
      INSERT INTO venue_spaces (id, venue_id, name, type, width, height, config_json)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(spaceId, req.params.id, name || 'Main Stage', type || 'stage_only', width || 800, height || 600, JSON.stringify(config_json || {}));

    if (entrances) {
      for (const entrance of entrances) {
        db.prepare(`
          INSERT INTO venue_entrances (id, space_id, label, position_x, position_y, type)
          VALUES (?, ?, ?, ?, ?, ?)
        `).run(uuidv4(), spaceId, entrance.label, entrance.position_x || 0, entrance.position_y || 0, entrance.type || 'left');
      }
    }
  });

  insertSpace();

  const space = db.prepare('SELECT * FROM venue_spaces WHERE id = ?').get(spaceId);
  const spaceEntrances = db.prepare('SELECT * FROM venue_entrances WHERE space_id = ?').all(spaceId);
  res.status(201).json({ ...space, config_json: JSON.parse(space.config_json || '{}'), entrances: spaceEntrances });
});

// DELETE /api/venues/:id
router.delete('/:id', (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM venues WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Venue not found' });

  const referenced = db.prepare('SELECT id FROM concerts WHERE venue_id = ? LIMIT 1').get(req.params.id);

  if (referenced) {
    db.prepare("UPDATE venues SET status = 'inactive', updated_at = datetime('now') WHERE id = ?").run(req.params.id);
    res.json({ message: 'Venue marked as inactive (referenced by concerts)' });
  } else {
    db.prepare('DELETE FROM venues WHERE id = ?').run(req.params.id);
    res.json({ message: 'Venue deleted' });
  }
});

module.exports = router;
