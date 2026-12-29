CREATE TABLE pet_actions (
  owner TEXT NOT NULL,
  request_id TEXT NOT NULL,
  breed TEXT NOT NULL,
  action TEXT NOT NULL CHECK(action IN ('feed','treat','pet','play')),
  sku TEXT,
  started INTEGER NOT NULL,
  PRIMARY KEY(owner,request_id),
  FOREIGN KEY(owner,breed) REFERENCES companions(owner,breed)
);
CREATE INDEX pet_action_stock ON pet_actions(owner,sku);
CREATE INDEX pet_action_time ON pet_actions(started);
CREATE INDEX pet_action_latest ON pet_actions(owner,breed,started);
CREATE INDEX pet_supplies_purchased ON shop_orders(account_id,item) WHERE store='pet_supplies';
