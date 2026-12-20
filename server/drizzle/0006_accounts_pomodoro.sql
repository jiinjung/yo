CREATE TABLE accounts (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  kind INTEGER NOT NULL DEFAULT 0,
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE account_sessions (
  token_hash TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES accounts(id),
  expires_at INTEGER NOT NULL
);
CREATE INDEX account_sessions_expiry ON account_sessions(expires_at);
CREATE TABLE auth_limits (key TEXT PRIMARY KEY, window_start INTEGER NOT NULL, attempts INTEGER NOT NULL);
ALTER TABLE guests ADD COLUMN account_id TEXT;
ALTER TABLE tasks ADD COLUMN account_id TEXT REFERENCES accounts(id);
ALTER TABLE tasks ADD COLUMN timer_state TEXT NOT NULL DEFAULT 'idle';
ALTER TABLE tasks ADD COLUMN ends_at INTEGER NOT NULL DEFAULT 0;
ALTER TABLE tasks ADD COLUMN remaining_ms INTEGER NOT NULL DEFAULT 1500000;
ALTER TABLE tasks ADD COLUMN sessions INTEGER NOT NULL DEFAULT 0;
CREATE INDEX tasks_account ON tasks(account_id);
CREATE UNIQUE INDEX one_running_timer_per_account ON tasks(account_id) WHERE timer_state = 'running';
CREATE TABLE presence_receipts (id TEXT PRIMARY KEY, seq INTEGER NOT NULL, t INTEGER NOT NULL);
