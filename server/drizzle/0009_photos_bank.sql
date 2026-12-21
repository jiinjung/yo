CREATE TABLE album_photos (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  id TEXT NOT NULL UNIQUE,
  owner_id TEXT NOT NULL REFERENCES accounts(id),
  place TEXT NOT NULL,
  taken_at INTEGER NOT NULL
);
CREATE INDEX album_by_owner ON album_photos(owner_id, seq);
ALTER TABLE direct_messages ADD COLUMN photo_id TEXT REFERENCES album_photos(id);
CREATE INDEX shared_photos ON direct_messages(photo_id, recipient_id) WHERE photo_id IS NOT NULL;
CREATE TABLE bank_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  account_id TEXT NOT NULL REFERENCES accounts(id),
  task_id TEXT NOT NULL,
  title TEXT NOT NULL,
  earned_at INTEGER NOT NULL,
  amount INTEGER NOT NULL CHECK (amount=250),
  seen INTEGER NOT NULL DEFAULT 0,
  UNIQUE (account_id,task_id,earned_at)
);
CREATE INDEX deposits_by_owner ON bank_entries(account_id,id);
