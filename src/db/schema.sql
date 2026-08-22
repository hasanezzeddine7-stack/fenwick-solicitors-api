-- fenwick: A law firm: clients, matters, time entries, disbursements and billing.
--
-- Every table carries created_at, and anything that can be corrected after the
-- fact carries updated_at as well. Money is in pence and time in whole days or
-- minutes, so that nothing in the schema is a float.

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('reception', 'fee_earner', 'cashier', 'viewer')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions (token);

CREATE TABLE IF NOT EXISTS api_keys (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  label TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  revoked_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS audit_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  method TEXT NOT NULL,
  path TEXT NOT NULL,
  status_code INTEGER NOT NULL,
  actor TEXT,
  took_ms INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_entries (created_at);

CREATE TABLE IF NOT EXISTS rate_limit_hits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  bucket TEXT NOT NULL,
  at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_rate_limit ON rate_limit_hits (bucket, at);

-- An office of the firm. The code is the one on the letterhead and the
-- * file reference.
CREATE TABLE IF NOT EXISTS offices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  town TEXT NOT NULL,
  opened_on TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE UNIQUE INDEX IF NOT EXISTS offices_code_idx ON offices (code);

-- A solicitor or paralegal who bills time. The SRA number is the
-- * regulator's and unique across the firm - it follows the person - and the
-- * hourly rate is theirs: a partner's hour and a trainee's hour on the same
-- * matter do not cost the client the same.
CREATE TABLE IF NOT EXISTS fee_earners (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  office_id INTEGER NOT NULL REFERENCES offices(id) ON DELETE CASCADE,
  sra_number TEXT NOT NULL,
  name TEXT NOT NULL,
  grade TEXT NOT NULL,
  hourly_rate_pence INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE UNIQUE INDEX IF NOT EXISTS fee_earners_sra_number_idx ON fee_earners (sra_number);

-- Somebody the firm acts for. A plain record - who they are and when they
-- * were taken on; the matters and the bills are held elsewhere.
CREATE TABLE IF NOT EXISTS clients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_ref TEXT NOT NULL,
  name TEXT NOT NULL,
  onboarded_on TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE UNIQUE INDEX IF NOT EXISTS clients_client_ref_idx ON clients (client_ref);

-- One instruction from a client - a conveyance, a dispute, an estate. Time
-- * and disbursements are recorded against it and it is billed from it. It is open
-- * while the work runs and closed once the file is put away; a closed matter
-- * takes no more time, because a bill has been drawn and the file is done.
CREATE TABLE IF NOT EXISTS matters (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_id INTEGER NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  reference TEXT NOT NULL,
  area TEXT NOT NULL,
  opened_on TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE UNIQUE INDEX IF NOT EXISTS matters_reference_idx ON matters (reference);

-- A unit of a fee earner's time on a matter. Time is recorded in units of
-- * six minutes - a tenth of an hour - and charged at that fee earner's hourly
-- * rate, so eleven units is an hour and six minutes' worth. The charge is worked
-- * out at the rate on the day and then held, because a rate review next quarter
-- * must not reprice work already recorded.
CREATE TABLE IF NOT EXISTS time_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  matter_id INTEGER NOT NULL REFERENCES matters(id) ON DELETE CASCADE,
  fee_earner_id INTEGER NOT NULL,
  worked_on TEXT NOT NULL,
  units INTEGER NOT NULL,
  narrative TEXT NOT NULL,
  amount_pence INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Money the firm pays out on a matter to somebody else - a search fee, a
-- * court fee, counsel. It is passed on to the client at what it cost, not marked
-- * up, and it is kept apart from the firm's own time so a bill can show the two
-- * separately and VAT can be taken on the right one.
CREATE TABLE IF NOT EXISTS disbursements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  matter_id INTEGER NOT NULL REFERENCES matters(id) ON DELETE CASCADE,
  incurred_on TEXT NOT NULL,
  description TEXT NOT NULL,
  amount_pence INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- A hearing listed in a matter. It is listed, then attended, adjourned or
-- * vacated; once it is any of those it does not change, because the outcome is
-- * what the next step and the client update both read from.
CREATE TABLE IF NOT EXISTS hearings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  matter_id INTEGER NOT NULL REFERENCES matters(id) ON DELETE CASCADE,
  listed_for TEXT NOT NULL,
  court TEXT NOT NULL,
  note TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'listed',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- A date a matter turns on - a limitation date, a filing deadline, an
-- * exchange. It is open until it is met or missed, and settles once; a missed
-- * deadline is a fact the file has to carry, so it is not quietly reopened.
CREATE TABLE IF NOT EXISTS deadlines (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  matter_id INTEGER NOT NULL REFERENCES matters(id) ON DELETE CASCADE,
  due_on TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- A document on the file - a contract, a witness statement, an order. A
-- * dated record of what is on the matter and when it went on, so the file's
-- * contents are there to list without opening every folder.
CREATE TABLE IF NOT EXISTS documents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  matter_id INTEGER NOT NULL REFERENCES matters(id) ON DELETE CASCADE,
  filed_on TEXT NOT NULL,
  title TEXT NOT NULL,
  kind TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- A letter or email in or out on a matter. The direction matters to the
-- * attendance record - what the firm was told and what it advised - so it is
-- * held rather than left to be worked out from who the sender was.
CREATE TABLE IF NOT EXISTS correspondence (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  matter_id INTEGER NOT NULL REFERENCES matters(id) ON DELETE CASCADE,
  sent_on TEXT NOT NULL,
  direction TEXT NOT NULL,
  summary TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- A formal promise given on a matter - to hold money, to send a document,
-- * to redeem a charge. It binds the firm until it is discharged, and it discharges
-- * once; an undertaking marked discharged that was not is how a firm ends up before
-- * the tribunal, so it does not un-discharge.
CREATE TABLE IF NOT EXISTS undertakings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  matter_id INTEGER NOT NULL REFERENCES matters(id) ON DELETE CASCADE,
  given_on TEXT NOT NULL,
  wording TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'outstanding',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- The bill drawn on a matter. It shows the firm's own charges - the profit
-- * costs, being the time recorded - with VAT on them, and the disbursements
-- * separately at cost with no VAT added by us. Keeping the two apart is not
-- * cosmetic: VAT is due on the firm's work and not on money merely passed
-- * through, so a bill that lumps them taxes the client on a court fee.
CREATE TABLE IF NOT EXISTS bills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  matter_id INTEGER NOT NULL,
  number TEXT NOT NULL,
  raised_on TEXT NOT NULL,
  profit_costs_pence INTEGER NOT NULL,
  vat_pence INTEGER NOT NULL,
  disbursements_pence INTEGER NOT NULL,
  total_pence INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE UNIQUE INDEX IF NOT EXISTS bills_number_idx ON bills (number);

-- A payment against an invoice. A learner often pays a block at a time, so
-- * an invoice is settled in parts; what is left is the gross less everything
-- * taken, and a payment that would take it past nil is turned away rather than
-- * left as a credit on the account.
CREATE TABLE IF NOT EXISTS payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  bill_id INTEGER NOT NULL,
  paid_on TEXT NOT NULL,
  method TEXT NOT NULL,
  amount_pence INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
