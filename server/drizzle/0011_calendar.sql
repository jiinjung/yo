ALTER TABLE tasks ADD COLUMN completed_on TEXT;
ALTER TABLE tasks ADD COLUMN archived INTEGER NOT NULL DEFAULT 0;
CREATE INDEX tasks_by_completion ON tasks(account_id,completed_on);
CREATE INDEX tasks_by_creation ON tasks(account_id,t);
CREATE INDEX focus_by_day ON bank_entries(account_id,earned_at);
CREATE TABLE workout_rewards (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  account_id TEXT NOT NULL REFERENCES accounts(id),
  day TEXT NOT NULL,
  earned_at INTEGER NOT NULL,
  amount INTEGER NOT NULL DEFAULT 500 CHECK (amount=500),
  UNIQUE (account_id,day)
);
