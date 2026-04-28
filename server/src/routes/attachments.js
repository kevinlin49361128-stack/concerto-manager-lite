const express = require('express');
const { v4: uuidv4 } = require('uuid');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { getDb } = require('../db/connection');

const router = express.Router();

const UPLOADS_DIR = process.env.CONSERTO_UPLOADS_DIR || path.join(__dirname, '..', '..', 'uploads');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const concertDir = path.join(UPLOADS_DIR, req.params.concertId);
    if (!fs.existsSync(concertDir)) {
      fs.mkdirSync(concertDir, { recursive: true });
    }
    cb(null, concertDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
});

// GET /api/concerts/:concertId/attachments
router.get('/:concertId/attachments', (req, res) => {
  const db = getDb();
  const { session_id, piece_id } = req.query;

  let sql = 'SELECT * FROM attachments WHERE concert_id = ?';
  const params = [req.params.concertId];

  if (session_id) {
    sql += ' AND session_id = ?';
    params.push(session_id);
  }

  if (piece_id) {
    sql += ' AND piece_id = ?';
    params.push(piece_id);
  }

  sql += ' ORDER BY created_at DESC';

  const attachments = db.prepare(sql).all(...params);
  res.json(attachments);
});

// POST /api/concerts/:concertId/attachments
router.post('/:concertId/attachments', upload.single('file'), (req, res) => {
  const db = getDb();
  const id = uuidv4();
  const { session_id, piece_id } = req.body;

  if (!req.file) return res.status(400).json({ error: 'File is required' });

  db.prepare(`
    INSERT INTO attachments (id, concert_id, session_id, piece_id, filename, original_name, mime_type, size)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id, req.params.concertId,
    session_id || null, piece_id || null,
    req.file.filename, req.file.originalname,
    req.file.mimetype, req.file.size
  );

  const attachment = db.prepare('SELECT * FROM attachments WHERE id = ?').get(id);
  res.status(201).json(attachment);
});

// GET /api/concerts/:concertId/attachments/:attachmentId/download
router.get('/:concertId/attachments/:attachmentId/download', (req, res) => {
  const db = getDb();
  const attachment = db.prepare('SELECT * FROM attachments WHERE id = ? AND concert_id = ?').get(req.params.attachmentId, req.params.concertId);
  if (!attachment) return res.status(404).json({ error: 'Attachment not found' });

  const filePath = path.join(UPLOADS_DIR, req.params.concertId, attachment.filename);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File not found on disk' });

  res.download(filePath, attachment.original_name);
});

// DELETE /api/concerts/:concertId/attachments/:attachmentId
router.delete('/:concertId/attachments/:attachmentId', (req, res) => {
  const db = getDb();
  const attachment = db.prepare('SELECT * FROM attachments WHERE id = ? AND concert_id = ?').get(req.params.attachmentId, req.params.concertId);
  if (!attachment) return res.status(404).json({ error: 'Attachment not found' });

  // Delete file from disk
  const filePath = path.join(UPLOADS_DIR, req.params.concertId, attachment.filename);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }

  db.prepare('DELETE FROM attachments WHERE id = ?').run(req.params.attachmentId);
  res.json({ message: 'Attachment deleted' });
});

module.exports = router;
