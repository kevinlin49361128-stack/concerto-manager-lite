-- Concerto Manager Lite - SQLite Schema
-- Schema Version: 1

PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

-- ============================================
-- Organization Layer (Member Pool / Piece Library / Venue Library)
-- ============================================

CREATE TABLE IF NOT EXISTS members (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  nickname TEXT,
  email TEXT,
  phone TEXT,
  section TEXT,
  instrument TEXT,
  seat_preference TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS pieces (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  composer TEXT,
  movements_json TEXT DEFAULT '[]',
  standard_instrumentation_json TEXT DEFAULT '{}',
  duration_minutes INTEGER,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS venues (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS venue_spaces (
  id TEXT PRIMARY KEY,
  venue_id TEXT NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'stage_only',
  width REAL NOT NULL DEFAULT 800,
  height REAL NOT NULL DEFAULT 600,
  config_json TEXT DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS venue_entrances (
  id TEXT PRIMARY KEY,
  space_id TEXT NOT NULL REFERENCES venue_spaces(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  position_x REAL NOT NULL DEFAULT 0,
  position_y REAL NOT NULL DEFAULT 0,
  type TEXT NOT NULL DEFAULT 'left'
);

-- ============================================
-- Concert Layer
-- ============================================

CREATE TABLE IF NOT EXISTS concerts (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  date TEXT,
  performance_start_time TEXT,
  organizer TEXT,
  venue_id TEXT REFERENCES venues(id),
  space_id TEXT REFERENCES venue_spaces(id),
  status TEXT NOT NULL DEFAULT 'draft',
  notes TEXT,
  archived_snapshot_json TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS concert_members (
  id TEXT PRIMARY KEY,
  concert_id TEXT NOT NULL REFERENCES concerts(id) ON DELETE CASCADE,
  member_id TEXT NOT NULL REFERENCES members(id),
  role TEXT NOT NULL DEFAULT 'regular',
  overrides_json TEXT DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(concert_id, member_id)
);

CREATE TABLE IF NOT EXISTS concert_pieces (
  id TEXT PRIMARY KEY,
  concert_id TEXT NOT NULL REFERENCES concerts(id) ON DELETE CASCADE,
  piece_id TEXT NOT NULL REFERENCES pieces(id),
  order_index INTEGER NOT NULL DEFAULT 0,
  half INTEGER NOT NULL DEFAULT 1,
  is_intermission INTEGER NOT NULL DEFAULT 0,
  selected_movements_json TEXT,
  instrumentation_override_json TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(concert_id, piece_id)
);

CREATE TABLE IF NOT EXISTS concert_tags (
  id TEXT PRIMARY KEY,
  concert_id TEXT NOT NULL REFERENCES concerts(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  layer TEXT NOT NULL DEFAULT 'scope',
  color TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS concert_member_tags (
  concert_member_id TEXT NOT NULL REFERENCES concert_members(id) ON DELETE CASCADE,
  tag_id TEXT NOT NULL REFERENCES concert_tags(id) ON DELETE CASCADE,
  PRIMARY KEY (concert_member_id, tag_id)
);

-- ============================================
-- Rehearsal
-- ============================================

CREATE TABLE IF NOT EXISTS rehearsal_sessions (
  id TEXT PRIMARY KEY,
  concert_id TEXT NOT NULL REFERENCES concerts(id) ON DELETE CASCADE,
  type TEXT NOT NULL DEFAULT 'tutti',
  date TEXT NOT NULL,
  start_time TEXT,
  end_time TEXT,
  venue_id TEXT REFERENCES venues(id),
  space_id TEXT REFERENCES venue_spaces(id),
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS rehearsal_pieces (
  session_id TEXT NOT NULL REFERENCES rehearsal_sessions(id) ON DELETE CASCADE,
  concert_piece_id TEXT NOT NULL REFERENCES concert_pieces(id) ON DELETE CASCADE,
  PRIMARY KEY (session_id, concert_piece_id)
);

CREATE TABLE IF NOT EXISTS rehearsal_attendance (
  session_id TEXT NOT NULL REFERENCES rehearsal_sessions(id) ON DELETE CASCADE,
  concert_member_id TEXT NOT NULL REFERENCES concert_members(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'present',
  PRIMARY KEY (session_id, concert_member_id)
);

-- ============================================
-- Programme & Transitions
-- ============================================

CREATE TABLE IF NOT EXISTS transitions (
  id TEXT PRIMARY KEY,
  concert_id TEXT NOT NULL REFERENCES concerts(id) ON DELETE CASCADE,
  from_piece_id TEXT NOT NULL REFERENCES concert_pieces(id) ON DELETE CASCADE,
  to_piece_id TEXT NOT NULL REFERENCES concert_pieces(id) ON DELETE CASCADE,
  estimated_duration_seconds INTEGER DEFAULT 120,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS transition_events (
  id TEXT PRIMARY KEY,
  transition_id TEXT NOT NULL REFERENCES transitions(id) ON DELETE CASCADE,
  type TEXT NOT NULL DEFAULT 'move',
  description TEXT,
  concert_member_id TEXT REFERENCES concert_members(id),
  from_position TEXT,
  to_position TEXT,
  exit_entrance_id TEXT REFERENCES venue_entrances(id),
  duration_seconds INTEGER DEFAULT 30,
  depends_on_event_id TEXT REFERENCES transition_events(id),
  order_index INTEGER NOT NULL DEFAULT 0
);

-- ============================================
-- Status Matrix
-- ============================================

CREATE TABLE IF NOT EXISTS status_matrix (
  concert_member_id TEXT NOT NULL REFERENCES concert_members(id) ON DELETE CASCADE,
  concert_piece_id TEXT NOT NULL REFERENCES concert_pieces(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'on_stage',
  PRIMARY KEY (concert_member_id, concert_piece_id)
);

-- ============================================
-- Seating
-- ============================================

CREATE TABLE IF NOT EXISTS seating_layouts (
  id TEXT PRIMARY KEY,
  concert_piece_id TEXT NOT NULL REFERENCES concert_pieces(id) ON DELETE CASCADE,
  config_json TEXT DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(concert_piece_id)
);

CREATE TABLE IF NOT EXISTS seat_positions (
  id TEXT PRIMARY KEY,
  layout_id TEXT NOT NULL REFERENCES seating_layouts(id) ON DELETE CASCADE,
  concert_member_id TEXT NOT NULL REFERENCES concert_members(id) ON DELETE CASCADE,
  x REAL NOT NULL DEFAULT 0,
  y REAL NOT NULL DEFAULT 0,
  z_index INTEGER NOT NULL DEFAULT 0,
  locked INTEGER NOT NULL DEFAULT 0,
  UNIQUE(layout_id, concert_member_id)
);

-- ============================================
-- Attachments
-- ============================================

CREATE TABLE IF NOT EXISTS attachments (
  id TEXT PRIMARY KEY,
  concert_id TEXT REFERENCES concerts(id) ON DELETE CASCADE,
  session_id TEXT REFERENCES rehearsal_sessions(id) ON DELETE SET NULL,
  piece_id TEXT REFERENCES concert_pieces(id) ON DELETE SET NULL,
  filename TEXT NOT NULL,
  original_name TEXT NOT NULL,
  mime_type TEXT,
  size INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ============================================
-- Export/Backup Logs
-- ============================================

CREATE TABLE IF NOT EXISTS export_logs (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  scope TEXT,
  filename TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ============================================
-- Schema Metadata
-- ============================================

CREATE TABLE IF NOT EXISTS schema_meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

INSERT OR IGNORE INTO schema_meta (key, value) VALUES ('schema_version', '1');
INSERT OR IGNORE INTO schema_meta (key, value) VALUES ('created_at', datetime('now'));
