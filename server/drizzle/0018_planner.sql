ALTER TABLE tasks ADD COLUMN minutes INTEGER NOT NULL DEFAULT 25 CHECK(minutes IN(10,25,45));
ALTER TABLE tasks ADD COLUMN scope TEXT CHECK(scope IN('day','week','month'));
ALTER TABLE tasks ADD COLUMN period TEXT;
ALTER TABLE tasks ADD COLUMN slot INTEGER CHECK(slot BETWEEN 1 AND 3);
ALTER TABLE tasks ADD COLUMN parent_goal TEXT;
ALTER TABLE tasks ADD COLUMN carried_from TEXT;
CREATE UNIQUE INDEX goal_slots ON tasks(account_id,scope,period,slot) WHERE scope IS NOT NULL AND archived=0;
CREATE UNIQUE INDEX carry_once ON tasks(account_id,carried_from) WHERE carried_from IS NOT NULL AND archived=0;
CREATE TABLE plan_credits (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 account_id TEXT NOT NULL REFERENCES accounts(id),
 kind TEXT NOT NULL CHECK(kind IN('focus','day','week','month','team')),
 ref TEXT NOT NULL,
 title TEXT NOT NULL,
 earned_at INTEGER NOT NULL,
 amount INTEGER NOT NULL CHECK(amount>0),
 seen INTEGER NOT NULL DEFAULT 0,
 UNIQUE(account_id,kind,ref)
);
CREATE INDEX credit_time ON plan_credits(account_id,earned_at);
CREATE TABLE plan_badges (
 account_id TEXT NOT NULL REFERENCES accounts(id),
 badge TEXT NOT NULL CHECK(badge IN('starLamp','crown')),
 day TEXT NOT NULL,
 PRIMARY KEY(account_id,badge)
);
CREATE TABLE study_pairs (
 id TEXT PRIMARY KEY,
 day TEXT NOT NULL,
 sender TEXT NOT NULL REFERENCES accounts(id),
 peer TEXT NOT NULL REFERENCES accounts(id),
 task TEXT NOT NULL,
 sent INTEGER NOT NULL,
 started INTEGER,
 acceptance TEXT,
 CHECK(sender<>peer)
);
CREATE INDEX pair_recipient ON study_pairs(peer,day);
CREATE INDEX pair_inviter ON study_pairs(sender,day);
CREATE TABLE coffee_pickups (
 receipt TEXT PRIMARY KEY REFERENCES shop_orders(receipt),
 picked_at INTEGER NOT NULL
);
