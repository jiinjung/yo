CREATE TABLE study_breaks (
  account_id TEXT PRIMARY KEY REFERENCES accounts(id),
  id TEXT NOT NULL,
  ends_at INTEGER NOT NULL,
  remaining_ms INTEGER NOT NULL DEFAULT 0,
  CHECK ((ends_at>0 AND remaining_ms=0) OR (ends_at=0 AND remaining_ms BETWEEN 1 AND 300000))
);
