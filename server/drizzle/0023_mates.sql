CREATE TABLE mate_rooms (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, founder TEXT NOT NULL REFERENCES accounts(id),
  created INTEGER NOT NULL, goal TEXT NOT NULL DEFAULT '', week TEXT NOT NULL DEFAULT '',
  revision INTEGER NOT NULL DEFAULT 0, target INTEGER NOT NULL DEFAULT 3, theme INTEGER NOT NULL DEFAULT 0,
  proposal TEXT, leader TEXT, minutes INTEGER, expires INTEGER, next_meet TEXT NOT NULL DEFAULT ''
);
CREATE TABLE mate_members (
  room TEXT NOT NULL REFERENCES mate_rooms(id), member TEXT NOT NULL REFERENCES accounts(id),
  seat INTEGER CHECK(seat BETWEEN 1 AND 6), inviter TEXT NOT NULL REFERENCES accounts(id),
  ready TEXT, task TEXT, seen INTEGER NOT NULL DEFAULT 0, tab TEXT, away INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY(room,member), UNIQUE(room,seat)
);
CREATE INDEX mate_directory ON mate_members(member);
CREATE TABLE mate_rounds (
  id TEXT PRIMARY KEY, room TEXT NOT NULL REFERENCES mate_rooms(id), started INTEGER NOT NULL,
  minutes INTEGER NOT NULL, ends INTEGER NOT NULL, settled INTEGER NOT NULL DEFAULT 0,
  won INTEGER NOT NULL DEFAULT 0, rest_until INTEGER NOT NULL
);
CREATE INDEX mate_recent ON mate_rounds(room,started);
CREATE INDEX mate_due ON mate_rounds(settled,ends);
CREATE TABLE mate_runs (
  round TEXT NOT NULL REFERENCES mate_rounds(id), member TEXT NOT NULL REFERENCES accounts(id),
  task TEXT NOT NULL, finished INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(round,member)
);
CREATE TABLE mate_pieces (
  id TEXT PRIMARY KEY, room TEXT NOT NULL REFERENCES mate_rooms(id),
  sku TEXT NOT NULL, slot INTEGER, buyer TEXT NOT NULL REFERENCES accounts(id),
  UNIQUE(room,slot)
);
CREATE TABLE mate_checkins (
  member TEXT NOT NULL REFERENCES accounts(id), day TEXT NOT NULL, mood INTEGER NOT NULL,
  visible INTEGER NOT NULL, entered INTEGER NOT NULL, PRIMARY KEY(member,day)
);
CREATE TABLE mate_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT, room TEXT NOT NULL REFERENCES mate_rooms(id),
  author TEXT NOT NULL REFERENCES accounts(id), recipient TEXT REFERENCES accounts(id),
  body TEXT NOT NULL, stamp TEXT NOT NULL, created INTEGER NOT NULL
);
CREATE INDEX mate_notes_feed ON mate_notes(room,id);
CREATE TABLE mate_screens (
  room TEXT PRIMARY KEY REFERENCES mate_rooms(id), host TEXT NOT NULL, session TEXT NOT NULL,
  video TEXT NOT NULL, live INTEGER NOT NULL, playing INTEGER NOT NULL,
  position REAL NOT NULL, rate REAL NOT NULL, changed INTEGER NOT NULL
);
