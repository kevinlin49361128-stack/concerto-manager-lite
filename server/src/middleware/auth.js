const jwt = require('jsonwebtoken');
const { getDb } = require('../db/connection');

const JWT_SECRET = process.env.JWT_SECRET || 'concerto-manager-lite-secret-change-in-production';
const TOKEN_EXPIRY = '7d';

function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const token = header.slice(7);
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Authentication required' });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}

function isAuthConfigured() {
  try {
    const db = getDb();
    const config = db.prepare("SELECT value FROM app_config WHERE key = 'auth_enabled'").get();
    return config && config.value === 'true';
  } catch (e) {
    // app_config table may not exist yet (migrations pending or failed) — treat as unconfigured
    return false;
  }
}

function optionalAuth(req, res, next) {
  // If auth is not configured yet, allow all requests
  if (!isAuthConfigured()) return next();
  return requireAuth(req, res, next);
}

// Block write operations for viewers (GET is always allowed)
function requireEditorForWrites(req, res, next) {
  if (!isAuthConfigured()) return next();
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return next();
  // Must be editor or admin to write
  if (!req.user) return res.status(401).json({ error: 'Authentication required' });
  if (req.user.role === 'viewer') {
    return res.status(403).json({ error: 'Viewers cannot modify data' });
  }
  next();
}

module.exports = { requireAuth, requireRole, optionalAuth, requireEditorForWrites, isAuthConfigured, JWT_SECRET, TOKEN_EXPIRY };
