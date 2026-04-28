const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../db/connection');

const router = express.Router();

// GET /api/concerts/:concertId/transitions
router.get('/:concertId/transitions', (req, res) => {
  const db = getDb();

  const transitions = db.prepare(`
    SELECT t.*,
      p1.title as from_piece_title, p2.title as to_piece_title
    FROM transitions t
    JOIN concert_pieces cp1 ON t.from_piece_id = cp1.id
    JOIN pieces p1 ON cp1.piece_id = p1.id
    JOIN concert_pieces cp2 ON t.to_piece_id = cp2.id
    JOIN pieces p2 ON cp2.piece_id = p2.id
    WHERE t.concert_id = ?
    ORDER BY cp1.order_index
  `).all(req.params.concertId);

  const result = transitions.map(t => {
    const events = db.prepare(`
      SELECT te.*, m.name as member_name
      FROM transition_events te
      LEFT JOIN concert_members cm ON te.concert_member_id = cm.id
      LEFT JOIN members m ON cm.member_id = m.id
      WHERE te.transition_id = ?
      ORDER BY te.phase, te.order_index
    `).all(t.id);
    return { ...t, events };
  });

  res.json(result);
});

// POST /api/concerts/:concertId/transitions
router.post('/:concertId/transitions', (req, res) => {
  const db = getDb();
  const id = uuidv4();
  const { from_piece_id, to_piece_id, estimated_duration_seconds, notes } = req.body;

  db.prepare(`
    INSERT INTO transitions (id, concert_id, from_piece_id, to_piece_id, estimated_duration_seconds, notes)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, req.params.concertId, from_piece_id, to_piece_id, estimated_duration_seconds || 120, notes || null);

  const transition = db.prepare('SELECT * FROM transitions WHERE id = ?').get(id);
  res.status(201).json(transition);
});

// PUT /api/concerts/:concertId/transitions/:transitionId
router.put('/:concertId/transitions/:transitionId', (req, res) => {
  const db = getDb();
  const { estimated_duration_seconds, notes } = req.body;

  db.prepare(`
    UPDATE transitions SET
      estimated_duration_seconds = COALESCE(?, estimated_duration_seconds),
      notes = COALESCE(?, notes)
    WHERE id = ?
  `).run(estimated_duration_seconds ?? null, notes ?? null, req.params.transitionId);

  const transition = db.prepare('SELECT * FROM transitions WHERE id = ?').get(req.params.transitionId);
  res.json(transition);
});

// DELETE /api/concerts/:concertId/transitions/:transitionId
router.delete('/:concertId/transitions/:transitionId', (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM transitions WHERE id = ?').run(req.params.transitionId);
  res.json({ message: 'Transition deleted' });
});

// POST /api/concerts/:concertId/transitions/:transitionId/generate
// Auto-generate transition events based on status_matrix diff
router.post('/:concertId/transitions/:transitionId/generate', (req, res) => {
  const db = getDb();
  const { transitionId, concertId } = req.params;

  const tr = db.prepare('SELECT * FROM transitions WHERE id = ?').get(transitionId);
  if (!tr) return res.status(404).json({ error: 'Transition not found' });

  // Clear existing events
  db.prepare('DELETE FROM transition_events WHERE transition_id = ?').run(transitionId);

  // Get members on_stage for each piece (no row = not_required)
  const getOnStage = (concertPieceId) => db.prepare(`
    SELECT cm.id as concert_member_id, m.name, m.section, m.instrument
    FROM concert_members cm
    JOIN members m ON cm.member_id = m.id
    JOIN status_matrix sm ON sm.concert_member_id = cm.id AND sm.concert_piece_id = ?
    WHERE cm.concert_id = ? AND sm.status = 'on_stage'
  `).all(concertPieceId, concertId);

  const fromMembers = getOnStage(tr.from_piece_id);
  const toMembers = getOnStage(tr.to_piece_id);
  const fromIds = new Set(fromMembers.map(m => m.concert_member_id));
  const toIds = new Set(toMembers.map(m => m.concert_member_id));

  const exitMembers = fromMembers.filter(m => !toIds.has(m.concert_member_id));
  const enterMembers = toMembers.filter(m => !fromIds.has(m.concert_member_id));
  const stayMembers = fromMembers.filter(m => toIds.has(m.concert_member_id));

  // Group by section
  const groupBySection = (members) => {
    const groups = {};
    members.forEach(m => {
      const sec = m.section || 'Other';
      if (!groups[sec]) groups[sec] = [];
      groups[sec].push(m);
    });
    return groups;
  };

  const events = [];
  let orderIdx = 0;

  // --- Phase 1: Exits + Teardowns ---
  const exitGroups = groupBySection(exitMembers);
  for (const [section, members] of Object.entries(exitGroups)) {
    const dur = 15 + members.length * 5;
    events.push({
      type: 'move', phase: 1, order_index: orderIdx++,
      description: `${section} ×${members.length} 退場`,
      duration_seconds: Math.min(dur, 60),
    });
  }

  // Stand changes for string sections
  const STRING_SECTIONS = ['Violin I', 'Violin II', 'Viola', 'Cello', 'Double Bass'];
  const fromBySection = groupBySection(fromMembers);
  const toBySection = groupBySection(toMembers);
  for (const sec of STRING_SECTIONS) {
    const countA = (fromBySection[sec] || []).length;
    const countB = (toBySection[sec] || []).length;
    const standsA = Math.ceil(countA / 2);
    const standsB = Math.ceil(countB / 2);
    const diff = standsB - standsA;
    if (diff < 0) {
      events.push({
        type: 'teardown', phase: 1, order_index: orderIdx++,
        description: `撤除 ${sec} 譜架 ×${Math.abs(diff)}`,
        duration_seconds: Math.abs(diff) * 10,
      });
    }
  }

  // Large instrument teardowns
  const BIG_INSTRUMENTS = ['Piano', 'Harp', 'Celesta', 'Organ', 'Harpsichord', 'Keyboard'];
  for (const instr of BIG_INSTRUMENTS) {
    const inA = fromMembers.some(m => m.instrument && m.instrument.toLowerCase().includes(instr.toLowerCase()));
    const inB = toMembers.some(m => m.instrument && m.instrument.toLowerCase().includes(instr.toLowerCase()));
    if (inA && !inB) {
      events.push({
        type: 'teardown', phase: 1, order_index: orderIdx++,
        description: `搬走${instr}`,
        duration_seconds: 45,
      });
    }
  }

  // --- Phase 2: Setups ---
  let hasPhase2 = false;

  // Stand additions
  for (const sec of STRING_SECTIONS) {
    const countA = (fromBySection[sec] || []).length;
    const countB = (toBySection[sec] || []).length;
    const standsA = Math.ceil(countA / 2);
    const standsB = Math.ceil(countB / 2);
    const diff = standsB - standsA;
    if (diff > 0) {
      hasPhase2 = true;
      events.push({
        type: 'setup', phase: 2, order_index: orderIdx++,
        description: `增設 ${sec} 譜架 ×${diff}`,
        duration_seconds: diff * 10,
      });
    }
  }

  // Large instrument setups
  for (const instr of BIG_INSTRUMENTS) {
    const inA = fromMembers.some(m => m.instrument && m.instrument.toLowerCase().includes(instr.toLowerCase()));
    const inB = toMembers.some(m => m.instrument && m.instrument.toLowerCase().includes(instr.toLowerCase()));
    if (!inA && inB) {
      hasPhase2 = true;
      events.push({
        type: 'setup', phase: 2, order_index: orderIdx++,
        description: `搬入${instr}`,
        duration_seconds: 45,
      });
    }
  }

  // --- Phase for Entrances: after any exits/teardowns/setups ---
  const hasPhase1 = events.some(e => e.phase === 1);
  const enterPhase = hasPhase2 ? 3 : hasPhase1 ? 2 : 1;
  const enterGroups = groupBySection(enterMembers);
  for (const [section, members] of Object.entries(enterGroups)) {
    const dur = 15 + members.length * 5;
    events.push({
      type: 'move', phase: enterPhase, order_index: orderIdx++,
      description: `${section} ×${members.length} 進場`,
      duration_seconds: Math.min(dur, 60),
    });
  }

  // Insert all events
  const insert = db.prepare(`
    INSERT INTO transition_events (id, transition_id, type, description, duration_seconds, phase, order_index)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertMany = db.transaction((evts) => {
    for (const e of evts) {
      insert.run(uuidv4(), transitionId, e.type, e.description, e.duration_seconds, e.phase, e.order_index);
    }
  });
  insertMany(events);

  // Calculate critical path and update estimated_duration
  const phases = {};
  events.forEach(e => {
    if (!phases[e.phase]) phases[e.phase] = 0;
    phases[e.phase] = Math.max(phases[e.phase], e.duration_seconds);
  });
  const criticalPath = Object.values(phases).reduce((a, b) => a + b, 0);
  if (criticalPath > 0) {
    db.prepare('UPDATE transitions SET estimated_duration_seconds = ? WHERE id = ?').run(criticalPath, transitionId);
  }

  // Return full transition with events
  const result = db.prepare('SELECT * FROM transitions WHERE id = ?').get(transitionId);
  result.events = db.prepare(`
    SELECT te.*, m.name as member_name
    FROM transition_events te
    LEFT JOIN concert_members cm ON te.concert_member_id = cm.id
    LEFT JOIN members m ON cm.member_id = m.id
    WHERE te.transition_id = ?
    ORDER BY te.phase, te.order_index
  `).all(transitionId);
  result.generated = { exitCount: exitMembers.length, enterCount: enterMembers.length, stayCount: stayMembers.length, eventCount: events.length };

  res.json(result);
});

// ---- Transition Events ----

// POST /api/concerts/:concertId/transitions/:transitionId/events
router.post('/:concertId/transitions/:transitionId/events', (req, res) => {
  const db = getDb();
  const id = uuidv4();
  const { type, description, concert_member_id, from_position, to_position, exit_entrance_id, duration_seconds, depends_on_event_id, order_index, phase } = req.body;

  db.prepare(`
    INSERT INTO transition_events (id, transition_id, type, description, concert_member_id, from_position, to_position, exit_entrance_id, duration_seconds, depends_on_event_id, order_index, phase)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, req.params.transitionId, type || 'move', description || null, concert_member_id || null, from_position || null, to_position || null, exit_entrance_id || null, duration_seconds || 30, depends_on_event_id || null, order_index || 0, phase || 1);

  const event = db.prepare('SELECT * FROM transition_events WHERE id = ?').get(id);
  res.status(201).json(event);
});

// PUT /api/concerts/:concertId/transitions/:transitionId/events/:eventId
router.put('/:concertId/transitions/:transitionId/events/:eventId', (req, res) => {
  const db = getDb();
  const { type, description, concert_member_id, from_position, to_position, exit_entrance_id, duration_seconds, depends_on_event_id, order_index, phase } = req.body;

  db.prepare(`
    UPDATE transition_events SET
      type = COALESCE(?, type),
      description = COALESCE(?, description),
      concert_member_id = COALESCE(?, concert_member_id),
      from_position = COALESCE(?, from_position),
      to_position = COALESCE(?, to_position),
      exit_entrance_id = COALESCE(?, exit_entrance_id),
      duration_seconds = COALESCE(?, duration_seconds),
      depends_on_event_id = COALESCE(?, depends_on_event_id),
      order_index = COALESCE(?, order_index),
      phase = COALESCE(?, phase)
    WHERE id = ?
  `).run(
    type ?? null, description ?? null, concert_member_id ?? null,
    from_position ?? null, to_position ?? null, exit_entrance_id ?? null,
    duration_seconds ?? null, depends_on_event_id ?? null, order_index ?? null,
    phase ?? null, req.params.eventId
  );

  const event = db.prepare('SELECT * FROM transition_events WHERE id = ?').get(req.params.eventId);
  res.json(event);
});

// DELETE /api/concerts/:concertId/transitions/:transitionId/events/:eventId
router.delete('/:concertId/transitions/:transitionId/events/:eventId', (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM transition_events WHERE id = ?').run(req.params.eventId);
  res.json({ message: 'Event deleted' });
});

module.exports = router;
