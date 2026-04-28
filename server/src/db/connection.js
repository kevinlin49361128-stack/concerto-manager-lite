const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const { runMigrations } = require('./migrate');

// In Electron, use userData dir; otherwise use project-relative path
const DB_PATH = process.env.CONCERTO_DATA_DIR
  ? path.join(process.env.CONCERTO_DATA_DIR, 'concerto.db')
  : path.join(__dirname, '..', '..', '..', 'data', 'concerto.db');

let db;

function getDb() {
  if (!db) {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    const newDb = new Database(DB_PATH);
    newDb.pragma('journal_mode = WAL');
    newDb.pragma('foreign_keys = ON');

    // Run migrations (handles both fresh installs and upgrades)
    // Only assign to `db` after migrations succeed, so a retry is possible on failure
    const result = runMigrations(newDb);
    if (result.applied > 0) {
      console.log(`Database migrations applied: ${result.applied} (now at version ${result.currentVersion})`);
    }
    db = newDb;
  }
  return db;
}

function closeDb() {
  if (db) {
    db.close();
    db = null;
  }
}

module.exports = { getDb, closeDb };
