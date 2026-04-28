const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../db/connection');
const { requireAuth, requireRole, isAuthConfigured, JWT_SECRET, TOKEN_EXPIRY } = require('../middleware/auth');

const router = express.Router();

// GET /api/auth/status — check if auth is configured + current user info
router.get('/status', (req, res) => {
  const configured = isAuthConfigured();
  const db = getDb();
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;

  // If token provided, validate it
  let user = null;
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    try {
      const payload = jwt.verify(header.slice(7), JWT_SECRET);
      const dbUser = db.prepare('SELECT id, username, display_name, role FROM users WHERE id = ?').get(payload.id);
      if (dbUser) user = dbUser;
    } catch (e) { /* invalid token, ignore */ }
  }

  res.json({ configured, userCount, user });
});

// POST /api/auth/setup — create the first admin user (only when no users exist)
router.post('/setup', (req, res) => {
  const db = getDb();
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get().count;

  if (userCount > 0) {
    return res.status(400).json({ error: 'Setup already completed. Use login instead.' });
  }

  const { username, password, displayName } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }
  if (password.length < 4) {
    return res.status(400).json({ error: 'Password must be at least 4 characters' });
  }

  const passwordHash = bcrypt.hashSync(password, 12);
  const userId = uuidv4();

  db.prepare('INSERT INTO users (id, username, display_name, password_hash, role) VALUES (?, ?, ?, ?, ?)').run(
    userId, username.trim(), displayName || username.trim(), passwordHash, 'admin'
  );

  // Enable auth
  db.prepare("INSERT OR REPLACE INTO app_config (key, value) VALUES ('auth_enabled', 'true')").run();

  // Generate token
  const token = jwt.sign({ id: userId, username: username.trim(), role: 'admin' }, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });

  res.status(201).json({
    message: 'Admin account created',
    token,
    user: { id: userId, username: username.trim(), displayName: displayName || username.trim(), role: 'admin' },
  });
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  const db = getDb();
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username.trim());
  if (!user) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }

  if (!bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }

  const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });

  res.json({
    token,
    user: { id: user.id, username: user.username, displayName: user.display_name, role: user.role },
  });
});

// POST /api/auth/change-password
router.post('/change-password', requireAuth, (req, res) => {
  const db = getDb();
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: 'Current and new passwords are required' });
  }
  if (newPassword.length < 4) {
    return res.status(400).json({ error: 'Password must be at least 4 characters' });
  }

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user || !bcrypt.compareSync(currentPassword, user.password_hash)) {
    return res.status(401).json({ error: 'Current password is incorrect' });
  }

  const hash = bcrypt.hashSync(newPassword, 12);
  db.prepare('UPDATE users SET password_hash = ?, updated_at = datetime(?) WHERE id = ?').run(hash, new Date().toISOString(), user.id);

  res.json({ message: 'Password changed successfully' });
});

// GET /api/auth/users — list users (admin only)
router.get('/users', requireAuth, requireRole('admin'), (req, res) => {
  const db = getDb();
  const users = db.prepare('SELECT id, username, display_name, role, created_at FROM users ORDER BY created_at').all();
  res.json(users);
});

// POST /api/auth/users — create user (admin only)
router.post('/users', requireAuth, requireRole('admin'), (req, res) => {
  const db = getDb();
  const { username, password, displayName, role } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username.trim());
  if (existing) {
    return res.status(409).json({ error: 'Username already exists' });
  }

  const validRoles = ['admin', 'editor', 'viewer'];
  const userRole = validRoles.includes(role) ? role : 'editor';

  const hash = bcrypt.hashSync(password, 12);
  const userId = uuidv4();
  db.prepare('INSERT INTO users (id, username, display_name, password_hash, role) VALUES (?, ?, ?, ?, ?)').run(
    userId, username.trim(), displayName || username.trim(), hash, userRole
  );

  res.status(201).json({ id: userId, username: username.trim(), displayName: displayName || username.trim(), role: userRole });
});

// DELETE /api/auth/users/:id — delete user (admin only, can't delete self)
router.delete('/users/:id', requireAuth, requireRole('admin'), (req, res) => {
  if (req.user.id === req.params.id) {
    return res.status(400).json({ error: 'Cannot delete your own account' });
  }

  const db = getDb();
  const result = db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ error: 'User not found' });

  res.json({ message: 'User deleted' });
});

module.exports = router;
