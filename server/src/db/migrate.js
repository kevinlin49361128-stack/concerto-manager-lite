const fs = require('fs');
const path = require('path');

// Primary: alongside this file (works in both dev and inside asar)
// Fallback: extraResources path (outside asar, always a real directory)
const MIGRATIONS_DIR = path.join(__dirname, 'migrations');
const MIGRATIONS_DIR_FALLBACK = process.resourcesPath
  ? path.join(process.resourcesPath, 'server', 'src', 'db', 'migrations')
  : null;

function getMigrationsDir() {
  try {
    fs.readdirSync(MIGRATIONS_DIR);
    return MIGRATIONS_DIR;
  } catch (e) {
    if (MIGRATIONS_DIR_FALLBACK) {
      try {
        fs.readdirSync(MIGRATIONS_DIR_FALLBACK);
        console.log('migrate: using extraResources migrations path');
        return MIGRATIONS_DIR_FALLBACK;
      } catch (e2) { /* fall through */ }
    }
    throw new Error(`Cannot find migrations directory: ${e.message}`);
  }
}

function runMigrations(db) {
  // Ensure schema_meta exists
  db.exec(`CREATE TABLE IF NOT EXISTS schema_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)`);

  const row = db.prepare("SELECT value FROM schema_meta WHERE key = 'schema_version'").get();
  const currentVersion = row ? parseInt(row.value, 10) : 0;

  // Read migration files sorted by number
  const migrationsDir = getMigrationsDir();
  const files = fs.readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort()
    .map(f => {
      const num = parseInt(f.split('_')[0], 10);
      return { file: f, version: num };
    })
    .filter(m => m.version > currentVersion);

  if (files.length === 0) {
    return { applied: 0, currentVersion };
  }

  let latest = currentVersion;
  for (const m of files) {
    try {
      const sql = fs.readFileSync(path.join(migrationsDir, m.file), 'utf-8');
      db.exec(sql);
      latest = m.version;
      console.log(`Migration applied: ${m.file}`);
    } catch (e) {
      console.error(`Migration failed: ${m.file} — ${e.message}`);
      throw e; // re-throw so connection.js knows migrations failed
    }
  }

  db.prepare("INSERT OR REPLACE INTO schema_meta (key, value) VALUES ('schema_version', ?)").run(String(latest));

  return { applied: files.length, currentVersion: latest };
}

module.exports = { runMigrations };
