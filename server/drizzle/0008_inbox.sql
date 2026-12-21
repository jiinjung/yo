CREATE TABLE direct_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sender_id TEXT NOT NULL REFERENCES accounts(id),
  recipient_id TEXT NOT NULL REFERENCES accounts(id),
  client_id TEXT NOT NULL,
  body TEXT NOT NULL CHECK (length(body) BETWEEN 1 AND 500),
  sent_at INTEGER NOT NULL,
  seen INTEGER NOT NULL DEFAULT 0,
  CHECK (sender_id <> recipient_id),
  UNIQUE (sender_id, client_id)
);
CREATE INDEX direct_thread ON direct_messages(sender_id, recipient_id, id);
CREATE INDEX direct_received ON direct_messages(recipient_id, id);
CREATE INDEX direct_unread ON direct_messages(recipient_id, sender_id) WHERE seen=0;
CREATE INDEX direct_sent ON direct_messages(sender_id, sent_at);
CREATE TABLE update_receipts (
  account_id TEXT PRIMARY KEY REFERENCES accounts(id),
  release_id INTEGER NOT NULL
);
