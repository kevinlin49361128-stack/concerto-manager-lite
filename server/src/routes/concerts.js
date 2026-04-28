const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../db/connection');

const router = express.Router();

// GET /api/concerts
router.get('/', (req, res) => {
  const db = getDb();
  const { status } = req.query;

  let sql = 'SELECT c.*, v.name as venue_name FROM concerts c LEFT JOIN venues v ON c.venue_id = v.id WHERE 1=1';
  const params = [];

  if (status) {
    sql += ' AND c.status = ?';
    params.push(status);
  }

  sql += ' ORDER BY c.date DESC, c.created_at DESC';

  const concerts = db.prepare(sql).all(...params);

  // Attach counts
  const result = concerts.map(c => {
    const memberCount = db.prepare('SELECT COUNT(*) as count FROM concert_members WHERE concert_id = ?').get(c.id).count;
    const pieceCount = db.prepare('SELECT COUNT(*) as count FROM concert_pieces WHERE concert_id = ?').get(c.id).count;
    return { ...c, member_count: memberCount, piece_count: pieceCount };
  });

  res.json(result);
});

// GET /api/concerts/:id
router.get('/:id', (req, res) => {
  const db = getDb();
  const concert = db.prepare(`
    SELECT c.*, v.name as venue_name
    FROM concerts c LEFT JOIN venues v ON c.venue_id = v.id
    WHERE c.id = ?
  `).get(req.params.id);
  if (!concert) return res.status(404).json({ error: 'Concert not found' });

  // Attach members with pool data
  const members = db.prepare(`
    SELECT cm.*, m.name, m.nickname, m.email, m.phone, m.section, m.instrument
    FROM concert_members cm
    JOIN members m ON cm.member_id = m.id
    WHERE cm.concert_id = ?
    ORDER BY m.section, m.name
  `).all(req.params.id);

  // Attach pieces with library data
  const pieces = db.prepare(`
    SELECT cp.*, p.title, p.composer, p.catalog_number, p.duration_minutes, p.movements_json, p.standard_instrumentation_json
    FROM concert_pieces cp
    JOIN pieces p ON cp.piece_id = p.id
    WHERE cp.concert_id = ?
    ORDER BY cp.order_index
  `).all(req.params.id);

  // Attach tags
  const tags = db.prepare('SELECT * FROM concert_tags WHERE concert_id = ?').all(req.params.id);

  // Attach member tags
  const membersWithTags = members.map(m => {
    const memberTags = db.prepare(`
      SELECT ct.* FROM concert_member_tags cmt
      JOIN concert_tags ct ON cmt.tag_id = ct.id
      WHERE cmt.concert_member_id = ?
    `).all(m.id);
    return {
      ...m,
      overrides_json: JSON.parse(m.overrides_json || '{}'),
      tags: memberTags,
    };
  });

  const parsedPieces = pieces.map(p => ({
    ...p,
    movements_json: JSON.parse(p.movements_json || '[]'),
    selected_movements_json: p.selected_movements_json ? JSON.parse(p.selected_movements_json) : null,
    standard_instrumentation_json: JSON.parse(p.standard_instrumentation_json || '{}'),
    instrumentation_override_json: p.instrumentation_override_json ? JSON.parse(p.instrumentation_override_json) : null,
  }));

  res.json({
    ...concert,
    members: membersWithTags,
    pieces: parsedPieces,
    tags,
  });
});

// POST /api/concerts
router.post('/', (req, res) => {
  const db = getDb();
  const id = uuidv4();
  const { name, date, performance_start_time, organizer, venue_id, space_id, notes } = req.body;

  if (!name) return res.status(400).json({ error: 'Name is required' });

  db.prepare(`
    INSERT INTO concerts (id, name, date, performance_start_time, organizer, venue_id, space_id, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, name, date || null, performance_start_time || null, organizer || null, venue_id || null, space_id || null, notes || null);

  const concert = db.prepare('SELECT * FROM concerts WHERE id = ?').get(id);
  res.status(201).json(concert);
});

// PUT /api/concerts/:id
router.put('/:id', (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM concerts WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Concert not found' });

  const { name, date, performance_start_time, organizer, venue_id, space_id, status, notes } = req.body;

  db.prepare(`
    UPDATE concerts SET
      name = COALESCE(?, name),
      date = COALESCE(?, date),
      performance_start_time = COALESCE(?, performance_start_time),
      organizer = COALESCE(?, organizer),
      venue_id = COALESCE(?, venue_id),
      space_id = COALESCE(?, space_id),
      status = COALESCE(?, status),
      notes = COALESCE(?, notes),
      updated_at = datetime('now')
    WHERE id = ?
  `).run(
    name ?? null, date ?? null, performance_start_time ?? null,
    organizer ?? null, venue_id ?? null, space_id ?? null,
    status ?? null, notes ?? null, req.params.id
  );

  const concert = db.prepare('SELECT * FROM concerts WHERE id = ?').get(req.params.id);
  res.json(concert);
});

// PUT /api/concerts/:id/archive
router.put('/:id/archive', (req, res) => {
  const db = getDb();
  const concert = db.prepare('SELECT * FROM concerts WHERE id = ?').get(req.params.id);
  if (!concert) return res.status(404).json({ error: 'Concert not found' });

  // Snapshot member and piece data at archive time
  const members = db.prepare(`
    SELECT cm.*, m.name, m.section, m.instrument
    FROM concert_members cm JOIN members m ON cm.member_id = m.id
    WHERE cm.concert_id = ?
  `).all(req.params.id);

  const pieces = db.prepare(`
    SELECT cp.*, p.title, p.composer
    FROM concert_pieces cp JOIN pieces p ON cp.piece_id = p.id
    WHERE cp.concert_id = ?
  `).all(req.params.id);

  const snapshot = JSON.stringify({ members, pieces, archived_at: new Date().toISOString() });

  db.prepare(`
    UPDATE concerts SET status = 'archived', archived_snapshot_json = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(snapshot, req.params.id);

  res.json({ message: 'Concert archived' });
});

// PUT /api/concerts/:id/unarchive
router.put('/:id/unarchive', (req, res) => {
  const db = getDb();
  db.prepare("UPDATE concerts SET status = 'active', updated_at = datetime('now') WHERE id = ?").run(req.params.id);
  res.json({ message: 'Concert unarchived' });
});

// DELETE /api/concerts/:id
router.delete('/:id', (req, res) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM concerts WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Concert not found' });

  db.prepare('DELETE FROM concerts WHERE id = ?').run(req.params.id);
  res.json({ message: 'Concert deleted' });
});

// ---- Concert Members ----

// POST /api/concerts/:id/members
router.post('/:id/members', (req, res) => {
  const db = getDb();
  const concert = db.prepare('SELECT * FROM concerts WHERE id = ?').get(req.params.id);
  if (!concert) return res.status(404).json({ error: 'Concert not found' });

  const { member_ids, role } = req.body;
  if (!member_ids || !Array.isArray(member_ids)) {
    return res.status(400).json({ error: 'member_ids array is required' });
  }

  const insert = db.prepare(`
    INSERT OR IGNORE INTO concert_members (id, concert_id, member_id, role)
    VALUES (?, ?, ?, ?)
  `);

  const insertMany = db.transaction((ids) => {
    for (const memberId of ids) {
      insert.run(uuidv4(), req.params.id, memberId, role || 'regular');
    }
  });

  insertMany(member_ids);

  const members = db.prepare(`
    SELECT cm.*, m.name, m.nickname, m.section, m.instrument
    FROM concert_members cm JOIN members m ON cm.member_id = m.id
    WHERE cm.concert_id = ?
    ORDER BY m.section, m.name
  `).all(req.params.id);

  res.status(201).json(members);
});

// PUT /api/concerts/:concertId/members/:memberId
router.put('/:concertId/members/:memberId', (req, res) => {
  const db = getDb();
  const { role, overrides_json } = req.body;

  db.prepare(`
    UPDATE concert_members SET
      role = COALESCE(?, role),
      overrides_json = COALESCE(?, overrides_json)
    WHERE concert_id = ? AND member_id = ?
  `).run(role ?? null, overrides_json ? JSON.stringify(overrides_json) : null, req.params.concertId, req.params.memberId);

  res.json({ message: 'Updated' });
});

// DELETE /api/concerts/:concertId/members/:memberId
router.delete('/:concertId/members/:memberId', (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM concert_members WHERE concert_id = ? AND member_id = ?').run(req.params.concertId, req.params.memberId);
  res.json({ message: 'Member removed from concert' });
});

// ---- Concert Pieces ----

// POST /api/concerts/:id/pieces
router.post('/:id/pieces', (req, res) => {
  const db = getDb();
  const concert = db.prepare('SELECT * FROM concerts WHERE id = ?').get(req.params.id);
  if (!concert) return res.status(404).json({ error: 'Concert not found' });

  const { piece_id, half, instrumentation_override_json, selected_movements } = req.body;
  if (!piece_id) return res.status(400).json({ error: 'piece_id is required' });

  // Get next order index
  const maxOrder = db.prepare('SELECT MAX(order_index) as max_idx FROM concert_pieces WHERE concert_id = ?').get(req.params.id);
  const orderIndex = (maxOrder.max_idx ?? -1) + 1;

  const id = uuidv4();
  db.prepare(`
    INSERT INTO concert_pieces (id, concert_id, piece_id, order_index, half, selected_movements_json, instrumentation_override_json)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, req.params.id, piece_id, orderIndex, half || 1,
    selected_movements ? JSON.stringify(selected_movements) : null,
    instrumentation_override_json ? JSON.stringify(instrumentation_override_json) : null);

  const piece = db.prepare(`
    SELECT cp.*, p.title, p.composer, p.duration_minutes
    FROM concert_pieces cp JOIN pieces p ON cp.piece_id = p.id
    WHERE cp.id = ?
  `).get(id);

  res.status(201).json(piece);
});

// PUT /api/concerts/:concertId/pieces/reorder
router.put('/:concertId/pieces/reorder', (req, res) => {
  const db = getDb();
  const { order } = req.body; // array of { id, order_index }

  if (!order || !Array.isArray(order)) {
    return res.status(400).json({ error: 'order array is required' });
  }

  const update = db.prepare('UPDATE concert_pieces SET order_index = ? WHERE id = ? AND concert_id = ?');
  const reorder = db.transaction(() => {
    for (const item of order) {
      update.run(item.order_index, item.id, req.params.concertId);
    }
  });

  reorder();
  res.json({ message: 'Reordered' });
});

// PUT /api/concerts/:concertId/pieces/:pieceId
router.put('/:concertId/pieces/:pieceId', (req, res) => {
  const db = getDb();
  const { half, is_intermission, selected_movements, instrumentation_override_json } = req.body;

  db.prepare(`
    UPDATE concert_pieces SET
      half = COALESCE(?, half),
      is_intermission = COALESCE(?, is_intermission),
      selected_movements_json = COALESCE(?, selected_movements_json),
      instrumentation_override_json = COALESCE(?, instrumentation_override_json)
    WHERE id = ? AND concert_id = ?
  `).run(
    half ?? null, is_intermission ?? null,
    selected_movements ? JSON.stringify(selected_movements) : null,
    instrumentation_override_json ? JSON.stringify(instrumentation_override_json) : null,
    req.params.pieceId, req.params.concertId
  );

  res.json({ message: 'Updated' });
});

// DELETE /api/concerts/:concertId/pieces/:pieceId
router.delete('/:concertId/pieces/:pieceId', (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM concert_pieces WHERE id = ? AND concert_id = ?').run(req.params.pieceId, req.params.concertId);
  res.json({ message: 'Piece removed from concert' });
});

// ---- Seed Demo Concert ----

// POST /api/concerts/seed-demo
router.post('/seed-demo', (req, res) => {
  try {
    const db = getDb();

    // Define 35 demo members across orchestra sections
    const demoMembers = [
      // Violin I (第一小提琴): 6 members
      { name: '[DEMO] 林美玲', section: '第一小提琴', instrument: 'Violin' },
      { name: '[DEMO] 陳志明', section: '第一小提琴', instrument: 'Violin' },
      { name: '[DEMO] 王雅琪', section: '第一小提琴', instrument: 'Violin' },
      { name: '[DEMO] 張家豪', section: '第一小提琴', instrument: 'Violin' },
      { name: '[DEMO] 李佩珊', section: '第一小提琴', instrument: 'Violin' },
      { name: '[DEMO] 黃建宏', section: '第一小提琴', instrument: 'Violin' },
      // Violin II (第二小提琴): 5 members
      { name: '[DEMO] 吳雅芬', section: '第二小提琴', instrument: 'Violin' },
      { name: '[DEMO] 劉俊賢', section: '第二小提琴', instrument: 'Violin' },
      { name: '[DEMO] 蔡宜蓁', section: '第二小提琴', instrument: 'Violin' },
      { name: '[DEMO] 許文傑', section: '第二小提琴', instrument: 'Violin' },
      { name: '[DEMO] 鄭淑惠', section: '第二小提琴', instrument: 'Violin' },
      // Viola (中提琴): 4 members
      { name: '[DEMO] 楊宗翰', section: '中提琴', instrument: 'Viola' },
      { name: '[DEMO] 周慧敏', section: '中提琴', instrument: 'Viola' },
      { name: '[DEMO] 洪振豪', section: '中提琴', instrument: 'Viola' },
      { name: '[DEMO] 曾雅琦', section: '中提琴', instrument: 'Viola' },
      // Cello (大提琴): 4 members
      { name: '[DEMO] 施宏達', section: '大提琴', instrument: 'Cello' },
      { name: '[DEMO] 彭詩涵', section: '大提琴', instrument: 'Cello' },
      { name: '[DEMO] 賴彥廷', section: '大提琴', instrument: 'Cello' },
      { name: '[DEMO] 沈雨萱', section: '大提琴', instrument: 'Cello' },
      // Bass (低音提琴): 2 members
      { name: '[DEMO] 潘柏翰', section: '低音提琴', instrument: 'Double Bass' },
      { name: '[DEMO] 郭佳蓉', section: '低音提琴', instrument: 'Double Bass' },
      // Flute (長笛): 2 members
      { name: '[DEMO] 呂致遠', section: '長笛', instrument: 'Flute' },
      { name: '[DEMO] 何婉如', section: '長笛', instrument: 'Flute' },
      // Oboe (雙簧管): 2 members
      { name: '[DEMO] 龔弘毅', section: '雙簧管', instrument: 'Oboe' },
      { name: '[DEMO] 范姜怡安', section: '雙簧管', instrument: 'Oboe' },
      // Clarinet (單簧管): 2 members
      { name: '[DEMO] 涂耀文', section: '單簧管', instrument: 'Clarinet' },
      { name: '[DEMO] 石曉嵐', section: '單簧管', instrument: 'Clarinet' },
      // Bassoon (巴松管): 2 members
      { name: '[DEMO] 尤皓宇', section: '巴松管', instrument: 'Bassoon' },
      { name: '[DEMO] 溫可欣', section: '巴松管', instrument: 'Bassoon' },
      // Horn (法國號): 2 members
      { name: '[DEMO] 傅浩然', section: '法國號', instrument: 'Horn' },
      { name: '[DEMO] 朱映彤', section: '法國號', instrument: 'Horn' },
      // Trumpet (小號): 2 members
      { name: '[DEMO] 邱子晴', section: '小號', instrument: 'Trumpet' },
      { name: '[DEMO] 金秉軒', section: '小號', instrument: 'Trumpet' },
      // Trombone (長號): 1 member
      { name: '[DEMO] 韓詠心', section: '長號', instrument: 'Trombone' },
      // Percussion (打擊樂): 1 member
      { name: '[DEMO] 馮冠宇', section: '打擊樂', instrument: 'Percussion' },
    ];

    // Define 3 demo pieces
    const demoPieces = [
      { title: 'Symphony No. 5 in C minor, Op. 67', composer: 'Beethoven', catalog_number: 'Op. 67', duration_minutes: 35 },
      { title: 'Eine kleine Nachtmusik, K. 525', composer: 'Mozart', catalog_number: 'K. 525', duration_minutes: 18 },
      { title: 'Hungarian Dance No. 5', composer: 'Brahms', catalog_number: null, duration_minutes: 3 },
    ];

    let membersCreated = 0;
    let piecesCreated = 0;

    const seedTransaction = db.transaction(() => {
      // 1. Create members (skip duplicates by name)
      const memberIds = [];
      const insertMember = db.prepare(`
        INSERT INTO members (id, name, section, instrument)
        VALUES (?, ?, ?, ?)
      `);
      const findMember = db.prepare('SELECT id FROM members WHERE name = ?');

      for (const m of demoMembers) {
        const existing = findMember.get(m.name);
        if (existing) {
          memberIds.push(existing.id);
        } else {
          const id = uuidv4();
          insertMember.run(id, m.name, m.section, m.instrument);
          memberIds.push(id);
          membersCreated++;
        }
      }

      // 2. Create pieces (skip duplicates by title)
      const pieceIds = [];
      const insertPiece = db.prepare(`
        INSERT INTO pieces (id, title, composer, catalog_number, duration_minutes)
        VALUES (?, ?, ?, ?, ?)
      `);
      const findPiece = db.prepare('SELECT id FROM pieces WHERE title = ?');

      for (const p of demoPieces) {
        const existing = findPiece.get(p.title);
        if (existing) {
          pieceIds.push(existing.id);
        } else {
          const id = uuidv4();
          insertPiece.run(id, p.title, p.composer, p.catalog_number, p.duration_minutes);
          pieceIds.push(id);
          piecesCreated++;
        }
      }

      // 3. Create the demo concert
      const concertId = uuidv4();
      const venue = db.prepare('SELECT id FROM venues LIMIT 1').get();
      const venueId = venue ? venue.id : null;

      db.prepare(`
        INSERT INTO concerts (id, name, date, organizer, venue_id, status)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(concertId, '[DEMO] 2026 夏季交響音樂會', '2026-07-15', '音樂總監', venueId, 'draft');

      // Add all members to the concert
      const insertConcertMember = db.prepare(`
        INSERT OR IGNORE INTO concert_members (id, concert_id, member_id, role)
        VALUES (?, ?, ?, ?)
      `);
      for (const memberId of memberIds) {
        insertConcertMember.run(uuidv4(), concertId, memberId, 'regular');
      }

      // Add all pieces to the concert programme
      const insertConcertPiece = db.prepare(`
        INSERT OR IGNORE INTO concert_pieces (id, concert_id, piece_id, order_index, half)
        VALUES (?, ?, ?, ?, ?)
      `);
      for (let i = 0; i < pieceIds.length; i++) {
        insertConcertPiece.run(uuidv4(), concertId, pieceIds[i], i, 1);
      }

      return concertId;
    });

    const concertId = seedTransaction();

    res.status(201).json({
      concert_id: concertId,
      members_created: membersCreated,
      pieces_created: piecesCreated,
      message: `Demo concert seeded with ${demoMembers.length} members and ${demoPieces.length} pieces.`,
    });
  } catch (err) {
    console.error('seed-demo error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
