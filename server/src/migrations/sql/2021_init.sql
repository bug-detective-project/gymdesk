-- GymDesk, first version. One row per gym, plan, member, payment and visit.

CREATE TABLE locations (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  capacity INTEGER NOT NULL
);

CREATE TABLE plans (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  kind TEXT NOT NULL,
  price_cents INTEGER NOT NULL,
  discount_percent INTEGER NOT NULL DEFAULT 0,
  visits INTEGER,
  valid_months INTEGER,
  description TEXT NOT NULL,
  archived_at TIMESTAMPTZ
);

CREATE TABLE members (
  id SERIAL PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  birthday DATE,
  key_tag TEXT NOT NULL,
  loc_id INTEGER NOT NULL REFERENCES locations (id),
  plan_id INTEGER NOT NULL REFERENCES plans (id),
  paid_through DATE,
  visits_left INTEGER,
  pack_expires_on DATE,
  canceled_on DATE,
  joined_on DATE NOT NULL,
  emergency_contact TEXT
);

CREATE UNIQUE INDEX members_email_key ON members (LOWER(email));
CREATE UNIQUE INDEX members_key_tag_key ON members (key_tag);

CREATE TABLE payments (
  id SERIAL PRIMARY KEY,
  member_id INTEGER NOT NULL REFERENCES members (id),
  plan_id INTEGER NOT NULL REFERENCES plans (id),
  ref TEXT NOT NULL,
  due_on DATE NOT NULL,
  paid_on DATE NOT NULL,
  method TEXT NOT NULL,
  amount_cents INTEGER NOT NULL
);

CREATE INDEX payments_member_idx ON payments (member_id, due_on);

CREATE TABLE visits (
  id SERIAL PRIMARY KEY,
  member_id INTEGER NOT NULL REFERENCES members (id),
  loc_id INTEGER NOT NULL REFERENCES locations (id),
  checked_in_at TIMESTAMPTZ NOT NULL
);
