CREATE TABLE ralph_pairs (
  rid TEXT PRIMARY KEY,
  sender TEXT NOT NULL,
  receiver TEXT NOT NULL,
  payer TEXT,
  kind TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'waiting',
  moves TEXT NOT NULL DEFAULT '[]',
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX ralph_live ON ralph_pairs(state,expires);
CREATE INDEX ralph_sender ON ralph_pairs(sender,updated);
CREATE INDEX ralph_receiver ON ralph_pairs(receiver,updated);
