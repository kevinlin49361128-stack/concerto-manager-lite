const express = require('express');
const cors = require('cors');
const path = require('path');
const { closeDb } = require('./db/connection');
const { createBackup, listBackups, startAutoBackup } = require('./services/backup');
const { optionalAuth, requireEditorForWrites } = require('./middleware/auth');

const authRouter = require('./routes/auth');
const membersRouter = require('./routes/members');
const piecesRouter = require('./routes/pieces');
const venuesRouter = require('./routes/venues');
const concertsRouter = require('./routes/concerts');
const rehearsalsRouter = require('./routes/rehearsals');
const attachmentsRouter = require('./routes/attachments');
const tagsRouter = require('./routes/tags');
const statusMatrixRouter = require('./routes/statusMatrix');
const transitionsRouter = require('./routes/transitions');
const seatingRouter = require('./routes/seating');
const sectionOrderingRouter = require('./routes/sectionOrdering');
const exportRouter = require('./routes/export');
const venueTemplatesRouter = require('./routes/venueTemplates');

const app = express();
const PORT = process.env.PORT || 3001;

// CORS — restrict to known origins in production
const allowedOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(',')
  : ['http://localhost:5173', 'http://localhost:3001', 'http://127.0.0.1:5173'];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, server-to-server, curl)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));
// In Electron, use userData dir for uploads; otherwise project-relative
const uploadsDir = process.env.CONCERTO_UPLOADS_DIR || path.join(__dirname, '..', 'uploads');
app.use('/uploads', express.static(uploadsDir));

// Auth routes — no auth required
app.use('/api/auth', authRouter);

// Health check — no auth required
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', version: '1.0.0' });
});

// Debug endpoint — reports DB/migration state (no auth, dev-only style info)
app.get('/api/debug', (req, res) => {
  try {
    const db = require('./db/connection').getDb();
    const version = db.prepare("SELECT value FROM schema_meta WHERE key = 'schema_version'").get();
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all().map(r => r.name);
    const memberCount = db.prepare('SELECT COUNT(*) as n FROM members').get().n;
    const pieceCount = db.prepare('SELECT COUNT(*) as n FROM pieces').get().n;
    res.json({ ok: true, schema_version: version?.value, tables, memberCount, pieceCount,
      resourcesPath: process.resourcesPath });
  } catch (e) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

// All other API routes — require auth if configured, block viewers on writes
app.use('/api/members', optionalAuth, requireEditorForWrites, membersRouter);
app.use('/api/pieces', optionalAuth, requireEditorForWrites, piecesRouter);
app.use('/api/venues', optionalAuth, requireEditorForWrites, venuesRouter);
app.use('/api/concerts', optionalAuth, requireEditorForWrites, concertsRouter);
app.use('/api/concerts', optionalAuth, requireEditorForWrites, rehearsalsRouter);
app.use('/api/concerts', optionalAuth, requireEditorForWrites, tagsRouter);
app.use('/api/concerts', optionalAuth, requireEditorForWrites, statusMatrixRouter);
app.use('/api/concerts', optionalAuth, requireEditorForWrites, transitionsRouter);
app.use('/api/concerts', optionalAuth, requireEditorForWrites, seatingRouter);
app.use('/api/concerts', optionalAuth, requireEditorForWrites, sectionOrderingRouter);
app.use('/api/concerts', optionalAuth, requireEditorForWrites, attachmentsRouter);
app.use('/api/export', optionalAuth, exportRouter);
app.use('/api/venue-templates', optionalAuth, requireEditorForWrites, venueTemplatesRouter);

// Backup endpoints — require auth if configured
app.get('/api/backups', optionalAuth, (req, res) => res.json(listBackups()));
app.post('/api/backups', optionalAuth, async (req, res) => {
  try {
    const result = await createBackup();
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});
app.get('/api/backups/:filename', optionalAuth, (req, res) => {
  const backupsDir = process.env.CONCERTO_DATA_DIR
    ? path.join(process.env.CONCERTO_DATA_DIR, 'backups')
    : path.join(__dirname, '..', '..', 'data', 'backups');
  const filePath = path.join(backupsDir, req.params.filename);
  if (!require('fs').existsSync(filePath)) return res.status(404).json({ error: 'Backup not found' });
  res.download(filePath);
});

// Analytics endpoint — require auth if configured
app.post('/api/analytics', optionalAuth, (req, res) => {
  const db = require('./db/connection').getDb();
  const { type, metadata } = req.body || {};
  if (!type) return res.status(400).json({ error: 'Event type required' });
  const { v4: uuidv4 } = require('uuid');
  try {
    db.prepare('INSERT INTO analytics_events (id, event_type, user_id, metadata) VALUES (?, ?, ?, ?)').run(
      uuidv4(), type, req.user?.id || null, JSON.stringify(metadata || {})
    );
  } catch (e) { /* table may not exist yet */ }
  res.json({ ok: true });
});

app.get('/api/analytics/summary', optionalAuth, (req, res) => {
  const db = require('./db/connection').getDb();
  try {
    const events = db.prepare(`
      SELECT event_type, COUNT(*) as count
      FROM analytics_events
      WHERE created_at >= datetime('now', '-30 days')
      GROUP BY event_type ORDER BY count DESC
    `).all();
    const total = db.prepare("SELECT COUNT(*) as count FROM analytics_events WHERE created_at >= datetime('now', '-30 days')").get();
    res.json({ events, total: total.count });
  } catch (e) {
    res.json({ events: [], total: 0 });
  }
});

// ── Global error handler — must be defined BEFORE static/catch-all ──────────
// Catches any error thrown from synchronous route handlers (outside try/catch).
// Returns JSON instead of Express's default HTML so the client always gets parseable errors.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('[Unhandled route error]', err);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

// Serve static client files in production
const clientDist = process.env.CONCERTO_IS_ELECTRON && !require('fs').existsSync(path.join(__dirname, '..', '..', 'client', 'dist'))
  ? path.join(process.resourcesPath || '', 'client', 'dist')
  : path.join(__dirname, '..', '..', 'client', 'dist');
if (require('fs').existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// In Electron we only need localhost; binding to 127.0.0.1 must match findFreePort's check
const HOST = process.env.CONCERTO_IS_ELECTRON ? '127.0.0.1' : '0.0.0.0';
app.listen(PORT, HOST, () => {
  console.log(`Concerto Manager API running on ${HOST}:${PORT}`);
  startAutoBackup();
});

process.on('SIGINT', () => {
  closeDb();
  process.exit(0);
});

process.on('SIGTERM', () => {
  closeDb();
  process.exit(0);
});
