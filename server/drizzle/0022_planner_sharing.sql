ALTER TABLE accounts ADD COLUMN share_day INTEGER NOT NULL DEFAULT 1 CHECK(share_day IN(0,1));
ALTER TABLE accounts ADD COLUMN share_week INTEGER NOT NULL DEFAULT 1 CHECK(share_week IN(0,1));
ALTER TABLE accounts ADD COLUMN share_month INTEGER NOT NULL DEFAULT 1 CHECK(share_month IN(0,1));
ALTER TABLE accounts ADD COLUMN share_agenda INTEGER NOT NULL DEFAULT 1 CHECK(share_agenda IN(0,1));
ALTER TABLE accounts ADD COLUMN share_focus INTEGER NOT NULL DEFAULT 1 CHECK(share_focus IN(0,1));
-- Preserve the visibility of existing schedules and old clients' writes.
ALTER TABLE agenda_events ADD COLUMN shared INTEGER NOT NULL DEFAULT 0 CHECK(shared IN(0,1));
CREATE TABLE goal_reactions (
  task_id TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  actor_id TEXT NOT NULL REFERENCES accounts(id),
  reaction TEXT NOT NULL CHECK(reaction IN ('heart','good')),
  PRIMARY KEY(task_id,actor_id)
);
