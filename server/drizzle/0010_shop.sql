ALTER TABLE accounts ADD COLUMN closet TEXT;
CREATE TABLE shop_orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  account_id TEXT NOT NULL REFERENCES accounts(id),
  request_id TEXT NOT NULL,
  receipt TEXT NOT NULL UNIQUE,
  store TEXT NOT NULL,
  item TEXT NOT NULL,
  title TEXT NOT NULL,
  cost_cents INTEGER NOT NULL CHECK(cost_cents > 0),
  purchased_at INTEGER NOT NULL,
  UNIQUE(account_id,request_id)
);
CREATE INDEX account_orders ON shop_orders(account_id,id);
