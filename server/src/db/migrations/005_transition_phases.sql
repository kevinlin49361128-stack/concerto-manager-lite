-- Add phase column to transition_events for parallel grouping
-- Phase 1 = first batch (parallel), Phase 2 = second batch, etc.
-- Within same phase, events run in parallel; phases run sequentially.
ALTER TABLE transition_events ADD COLUMN phase INTEGER NOT NULL DEFAULT 1;
