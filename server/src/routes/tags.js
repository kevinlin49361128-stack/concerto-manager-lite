const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../db/connection');

const router = express.Router();

// GET /api/concerts/:concertId/tags
router.get('/:concertId/tags', (req, res) => {
  const db = getDb();
  const tags = db.prepare('SELECT * FROM concert_tags WHERE concert_id = ? ORDER BY layer, name').all(req.params.concertId);
  res.json(tags);
});

// POST /api/concerts/:concertId/tags
router.post('/:concertId/tags', (req, res) => {
  const db = getDb();
  const id = uuidv4();
  const { name, layer, color } = req.body;

  if (!name) return res.status(400).json({ error: 'Name is required' });

  db.prepare('INSERT INTO concert_tags (id, concert_id, name, layer, color) VALUES (?, ?, ?, ?, ?)').run(id, req.params.concertId, name, layer || 'scope', color || null);

  const tag = db.prepare('SELECT * FROM concert_tags WHERE id = ?').get(id);
  res.status(201).json(tag);
});

// PUT /api/concerts/:concertId/tags/:tagId
router.put('/:concertId/tags/:tagId', (req, res) => {
  const db = getDb();
  const { name, layer, color } = req.body;

  db.prepare(`
    UPDATE concert_tags SET
      name = COALESCE(?, name),
      layer = COALESCE(?, layer),
      color = COALESCE(?, color)
    WHERE id = ? AND concert_id = ?
  `).run(name ?? null, layer ?? null, color ?? null, req.params.tagId, req.params.concertId);

  const tag = db.prepare('SELECT * FROM concert_tags WHERE id = ?').get(req.params.tagId);
  res.json(tag);
});

// DELETE /api/concerts/:concertId/tags/:tagId
router.delete('/:concertId/tags/:tagId', (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM concert_tags WHERE id = ? AND concert_id = ?').run(req.params.tagId, req.params.concertId);
  res.json({ message: 'Tag deleted' });
});

// POST /api/concerts/:concertId/members/:concertMemberId/tags
router.post('/:concertId/members/:concertMemberId/tags', (req, res) => {
  const db = getDb();
  const { tag_ids } = req.body;

  if (!tag_ids || !Array.isArray(tag_ids)) {
    return res.status(400).json({ error: 'tag_ids array is required' });
  }

  const upsert = db.prepare('INSERT OR IGNORE INTO concert_member_tags (concert_member_id, tag_id) VALUES (?, ?)');

  const assignTags = db.transaction(() => {
    // Clear existing tags for this member
    db.prepare('DELETE FROM concert_member_tags WHERE concert_member_id = ?').run(req.params.concertMemberId);
    for (const tagId of tag_ids) {
      upsert.run(req.params.concertMemberId, tagId);
    }
  });

  assignTags();
  res.json({ message: 'Tags assigned' });
});

module.exports = router;
