CREATE TABLE agenda_events (
 id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES accounts(id), title TEXT NOT NULL,
 day TEXT NOT NULL, start INTEGER NOT NULL, duration INTEGER NOT NULL,
 category TEXT NOT NULL, color TEXT NOT NULL, place TEXT NOT NULL, reminder INTEGER NOT NULL,
 cadence TEXT NOT NULL, until_day TEXT NOT NULL, busy INTEGER NOT NULL DEFAULT 0,
 peer TEXT REFERENCES accounts(id), status TEXT NOT NULL, revision INTEGER NOT NULL DEFAULT 1,
 task TEXT, created INTEGER NOT NULL
);
CREATE INDEX agenda_by_owner ON agenda_events(owner,day);
CREATE INDEX agenda_by_peer ON agenda_events(peer,status);
CREATE TABLE agenda_moves (
 event TEXT NOT NULL REFERENCES agenda_events(id) ON DELETE CASCADE, original TEXT NOT NULL,
 day TEXT NOT NULL, start INTEGER NOT NULL, PRIMARY KEY(event,original)
);
CREATE TABLE agenda_done (
 event TEXT NOT NULL REFERENCES agenda_events(id) ON DELETE CASCADE, original TEXT NOT NULL,
 owner TEXT NOT NULL REFERENCES accounts(id), PRIMARY KEY(event,original,owner)
);
CREATE TABLE agenda_categories (
 owner TEXT NOT NULL REFERENCES accounts(id), label TEXT NOT NULL, color TEXT NOT NULL,
 PRIMARY KEY(owner,label)
);
CREATE TABLE agenda_habits (
 id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES accounts(id), title TEXT NOT NULL, created TEXT NOT NULL, retired TEXT
);
CREATE INDEX habits_by_owner ON agenda_habits(owner);
CREATE TABLE agenda_ticks (
 habit TEXT NOT NULL REFERENCES agenda_habits(id), day TEXT NOT NULL, PRIMARY KEY(habit,day)
);
CREATE TABLE agenda_prizes (owner TEXT PRIMARY KEY REFERENCES accounts(id), day TEXT NOT NULL);
CREATE TABLE agenda_stays (
 owner TEXT NOT NULL REFERENCES accounts(id), day TEXT NOT NULL, place TEXT NOT NULL, seconds INTEGER NOT NULL,
 PRIMARY KEY(owner,day,place)
);
CREATE TABLE agenda_presence (
 owner TEXT PRIMARY KEY REFERENCES accounts(id), place TEXT NOT NULL, last_seen INTEGER NOT NULL
);
