CREATE TABLE studio_bouquets (
  order_id INTEGER PRIMARY KEY REFERENCES shop_orders(id),
  recipient TEXT REFERENCES accounts(id),
  guest TEXT,
  CHECK ((recipient IS NULL) != (guest IS NULL))
);
CREATE INDEX bouquet_owner ON studio_bouquets(recipient);
CREATE INDEX guest_bouquets ON studio_bouquets(guest) WHERE guest IS NOT NULL;

CREATE TABLE companions (
  owner TEXT NOT NULL REFERENCES accounts(id),
  breed TEXT NOT NULL,
  nickname TEXT NOT NULL,
  mode TEXT NOT NULL CHECK(mode IN ('home','follow','rest')),
  adopted INTEGER NOT NULL,
  PRIMARY KEY(owner,breed)
);
CREATE UNIQUE INDEX pet_follower ON companions(owner) WHERE mode='follow';
CREATE INDEX pet_location ON companions(owner,mode);
