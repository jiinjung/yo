CREATE TABLE coho_screen (
  room INTEGER PRIMARY KEY CHECK(room = 1),
  host TEXT NOT NULL,
  session TEXT NOT NULL,
  video TEXT NOT NULL,
  live INTEGER NOT NULL,
  playing INTEGER NOT NULL,
  position REAL NOT NULL,
  rate REAL NOT NULL,
  changed INTEGER NOT NULL
);
