-- Add catalog_number column to pieces table (e.g. "Op. 67", "BWV 1046", "K. 550", "RV 297")
ALTER TABLE pieces ADD COLUMN catalog_number TEXT;

-- Backfill catalog numbers from existing titles using pattern matching
-- Op. numbers (Beethoven, Brahms, Tchaikovsky, etc.)
UPDATE pieces SET catalog_number = 'Op. ' || SUBSTR(title, INSTR(title, 'Op. ') + 4,
  CASE
    WHEN INSTR(SUBSTR(title, INSTR(title, 'Op. ') + 4), ' ') > 0
    THEN INSTR(SUBSTR(title, INSTR(title, 'Op. ') + 4), ' ') - 1
    WHEN INSTR(SUBSTR(title, INSTR(title, 'Op. ') + 4), '"') > 0
    THEN INSTR(SUBSTR(title, INSTR(title, 'Op. ') + 4), '"') - 2
    ELSE LENGTH(SUBSTR(title, INSTR(title, 'Op. ') + 4))
  END
) WHERE title LIKE '%Op. %' AND catalog_number IS NULL;

-- BWV numbers (Bach)
UPDATE pieces SET catalog_number = 'BWV ' || SUBSTR(title, INSTR(title, 'BWV ') + 4,
  CASE
    WHEN INSTR(SUBSTR(title, INSTR(title, 'BWV ') + 4), ' ') > 0
    THEN INSTR(SUBSTR(title, INSTR(title, 'BWV ') + 4), ' ') - 1
    WHEN INSTR(SUBSTR(title, INSTR(title, 'BWV ') + 4), '"') > 0
    THEN INSTR(SUBSTR(title, INSTR(title, 'BWV ') + 4), '"') - 2
    ELSE LENGTH(SUBSTR(title, INSTR(title, 'BWV ') + 4))
  END
) WHERE title LIKE '%BWV %' AND catalog_number IS NULL;

-- K. numbers (Mozart)
UPDATE pieces SET catalog_number = 'K. ' || SUBSTR(title, INSTR(title, 'K. ') + 3,
  CASE
    WHEN INSTR(SUBSTR(title, INSTR(title, 'K. ') + 3), ' ') > 0
    THEN INSTR(SUBSTR(title, INSTR(title, 'K. ') + 3), ' ') - 1
    WHEN INSTR(SUBSTR(title, INSTR(title, 'K. ') + 3), '"') > 0
    THEN INSTR(SUBSTR(title, INSTR(title, 'K. ') + 3), '"') - 2
    ELSE LENGTH(SUBSTR(title, INSTR(title, 'K. ') + 3))
  END
) WHERE title LIKE '%, K. %' AND catalog_number IS NULL;

-- RV numbers (Vivaldi)
UPDATE pieces SET catalog_number = 'RV ' || SUBSTR(title, INSTR(title, 'RV ') + 3,
  CASE
    WHEN INSTR(SUBSTR(title, INSTR(title, 'RV ') + 3), ' ') > 0
    THEN INSTR(SUBSTR(title, INSTR(title, 'RV ') + 3), ' ') - 1
    WHEN INSTR(SUBSTR(title, INSTR(title, 'RV ') + 3), '"') > 0
    THEN INSTR(SUBSTR(title, INSTR(title, 'RV ') + 3), '"') - 2
    ELSE LENGTH(SUBSTR(title, INSTR(title, 'RV ') + 3))
  END
) WHERE title LIKE '%, RV %' AND catalog_number IS NULL;

-- HWV numbers (Handel)
UPDATE pieces SET catalog_number = 'HWV ' || SUBSTR(title, INSTR(title, 'HWV ') + 4,
  CASE
    WHEN INSTR(SUBSTR(title, INSTR(title, 'HWV ') + 4), ' ') > 0
    THEN INSTR(SUBSTR(title, INSTR(title, 'HWV ') + 4), ' ') - 1
    ELSE LENGTH(SUBSTR(title, INSTR(title, 'HWV ') + 4))
  END
) WHERE title LIKE '%HWV %' AND catalog_number IS NULL;

-- D. numbers (Schubert)
UPDATE pieces SET catalog_number = 'D. ' || SUBSTR(title, INSTR(title, ', D. ') + 4,
  CASE
    WHEN INSTR(SUBSTR(title, INSTR(title, ', D. ') + 4), ' ') > 0
    THEN INSTR(SUBSTR(title, INSTR(title, ', D. ') + 4), ' ') - 1
    WHEN INSTR(SUBSTR(title, INSTR(title, ', D. ') + 4), '"') > 0
    THEN INSTR(SUBSTR(title, INSTR(title, ', D. ') + 4), '"') - 2
    ELSE LENGTH(SUBSTR(title, INSTR(title, ', D. ') + 4))
  END
) WHERE title LIKE '%, D. %' AND catalog_number IS NULL;

-- WWV numbers (Wagner)
UPDATE pieces SET catalog_number = 'WWV ' || SUBSTR(title, INSTR(title, 'WWV ') + 4,
  CASE
    WHEN INSTR(SUBSTR(title, INSTR(title, 'WWV ') + 4), ' ') > 0
    THEN INSTR(SUBSTR(title, INSTR(title, 'WWV ') + 4), ' ') - 1
    ELSE LENGTH(SUBSTR(title, INSTR(title, 'WWV ') + 4))
  END
) WHERE title LIKE '%WWV %' AND catalog_number IS NULL;

-- WAB numbers (Bruckner)
UPDATE pieces SET catalog_number = 'WAB ' || SUBSTR(title, INSTR(title, 'WAB ') + 4,
  CASE
    WHEN INSTR(SUBSTR(title, INSTR(title, 'WAB ') + 4), ' ') > 0
    THEN INSTR(SUBSTR(title, INSTR(title, 'WAB ') + 4), ' ') - 1
    ELSE LENGTH(SUBSTR(title, INSTR(title, 'WAB ') + 4))
  END
) WHERE title LIKE '%WAB %' AND catalog_number IS NULL;

-- TrV numbers (R. Strauss)
UPDATE pieces SET catalog_number = 'TrV ' || SUBSTR(title, INSTR(title, 'TrV ') + 4,
  CASE
    WHEN INSTR(SUBSTR(title, INSTR(title, 'TrV ') + 4), ' ') > 0
    THEN INSTR(SUBSTR(title, INSTR(title, 'TrV ') + 4), ' ') - 1
    ELSE LENGTH(SUBSTR(title, INSTR(title, 'TrV ') + 4))
  END
) WHERE title LIKE '%TrV %' AND catalog_number IS NULL;

-- Sz. numbers (Bartók)
UPDATE pieces SET catalog_number = 'Sz. ' || SUBSTR(title, INSTR(title, 'Sz. ') + 4,
  CASE
    WHEN INSTR(SUBSTR(title, INSTR(title, 'Sz. ') + 4), ' ') > 0
    THEN INSTR(SUBSTR(title, INSTR(title, 'Sz. ') + 4), ' ') - 1
    ELSE LENGTH(SUBSTR(title, INSTR(title, 'Sz. ') + 4))
  END
) WHERE title LIKE '%Sz. %' AND catalog_number IS NULL;

-- S. numbers (Liszt)
UPDATE pieces SET catalog_number = 'S. ' || SUBSTR(title, INSTR(title, ', S. ') + 4,
  CASE
    WHEN INSTR(SUBSTR(title, INSTR(title, ', S. ') + 4), ' ') > 0
    THEN INSTR(SUBSTR(title, INSTR(title, ', S. ') + 4), ' ') - 1
    ELSE LENGTH(SUBSTR(title, INSTR(title, ', S. ') + 4))
  END
) WHERE title LIKE '%, S. %' AND catalog_number IS NULL;

-- BV numbers (Busoni)
UPDATE pieces SET catalog_number = 'BV ' || SUBSTR(title, INSTR(title, 'BV ') + 3,
  CASE
    WHEN INSTR(SUBSTR(title, INSTR(title, 'BV ') + 3), ' ') > 0
    THEN INSTR(SUBSTR(title, INSTR(title, 'BV ') + 3), ' ') - 1
    ELSE LENGTH(SUBSTR(title, INSTR(title, 'BV ') + 3))
  END
) WHERE title LIKE '%BV %' AND catalog_number IS NULL;
