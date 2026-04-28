-- Migration 006: Section ordering per concert
CREATE TABLE IF NOT EXISTS section_orderings (
  id TEXT PRIMARY KEY,
  concert_id TEXT NOT NULL REFERENCES concerts(id) ON DELETE CASCADE,
  concert_member_id TEXT NOT NULL REFERENCES concert_members(id) ON DELETE CASCADE,
  section TEXT NOT NULL,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(concert_id, concert_member_id)
);

CREATE INDEX IF NOT EXISTS idx_section_orderings_concert ON section_orderings(concert_id, section);
