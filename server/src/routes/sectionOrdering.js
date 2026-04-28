const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../db/connection');

const router = express.Router();

// GET /api/concerts/:concertId/section-ordering
// Returns members grouped by section with their saved order.
// Falls back to alphabetical-by-name within each section if no order saved.
router.get('/:concertId/section-ordering', (req, res) => {
  const db = getDb();
  const { concertId } = req.params;

  // Get all concert members with their member details
  const members = db.prepare(`
    SELECT cm.id as concert_member_id, m.name, m.section, m.instrument
    FROM concert_members cm
    JOIN members m ON cm.member_id = m.id
    WHERE cm.concert_id = ?
    ORDER BY m.section, m.name
  `).all(concertId);

  // Get saved orderings for this concert
  const savedOrderings = db.prepare(`
    SELECT concert_member_id, order_index
    FROM section_orderings
    WHERE concert_id = ?
  `).all(concertId);

  const orderMap = {};
  savedOrderings.forEach(o => { orderMap[o.concert_member_id] = o.order_index; });

  // Group members by section, applying saved order_index (or default alphabetical)
  const sectionsMap = {};
  members.forEach(m => {
    const sec = m.section || '未分類';
    if (!sectionsMap[sec]) sectionsMap[sec] = [];
    sectionsMap[sec].push({
      concert_member_id: m.concert_member_id,
      name: m.name,
      section: m.section,
      instrument: m.instrument,
      order_index: orderMap[m.concert_member_id] ?? null,
    });
  });

  // Sort within each section: saved order first, then alphabetical for unsaved
  Object.keys(sectionsMap).forEach(sec => {
    const hasSavedOrder = sectionsMap[sec].some(m => m.order_index !== null);
    if (hasSavedOrder) {
      sectionsMap[sec].sort((a, b) => {
        const oa = a.order_index ?? 9999;
        const ob = b.order_index ?? 9999;
        return oa !== ob ? oa - ob : a.name.localeCompare(b.name);
      });
    }
    // Normalize order_index to 0-based sequential
    sectionsMap[sec].forEach((m, i) => { m.order_index = i; });
  });

  res.json({ sections: sectionsMap });
});

// PUT /api/concerts/:concertId/section-ordering
// Body: { ordering: [{ concert_member_id, section, order_index }] }
router.put('/:concertId/section-ordering', (req, res) => {
  const db = getDb();
  const { concertId } = req.params;
  const { ordering } = req.body;

  if (!Array.isArray(ordering)) {
    return res.status(400).json({ error: 'ordering must be an array' });
  }

  const save = db.transaction(() => {
    const upsert = db.prepare(`
      INSERT INTO section_orderings (id, concert_id, concert_member_id, section, order_index, updated_at)
      VALUES (?, ?, ?, ?, ?, datetime('now'))
      ON CONFLICT(concert_id, concert_member_id)
      DO UPDATE SET section = excluded.section, order_index = excluded.order_index, updated_at = excluded.updated_at
    `);

    for (const item of ordering) {
      upsert.run(
        uuidv4(),
        concertId,
        item.concert_member_id,
        item.section || '',
        item.order_index ?? 0,
      );
    }
  });

  save();
  res.json({ ok: true });
});

module.exports = router;
