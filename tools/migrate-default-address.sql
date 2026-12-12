CREATE TABLE IF NOT EXISTS member_default_addresses (
  member INTEGER PRIMARY KEY REFERENCES members(id),
  address INTEGER NOT NULL REFERENCES addresses(id)
);
