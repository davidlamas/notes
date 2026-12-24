PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS sign_in_tokens (
  token_hash TEXT PRIMARY KEY,
  account TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('contributor','moderator')),
  expires_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  account TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('contributor','moderator')),
  expires_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS oauth_states (
  token_hash TEXT PRIMARY KEY,
  verifier TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS rate_limits (
  rate_key TEXT NOT NULL,
  time_slot INTEGER NOT NULL,
  uses INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  PRIMARY KEY (rate_key, time_slot)
);

CREATE TABLE IF NOT EXISTS examples (
  id TEXT PRIMARY KEY,
  owner TEXT NOT NULL,
  title TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('idle','submitted','changes_requested','declined','withdrawn','deleting')),
  draft TEXT,
  published TEXT,
  removal_requested INTEGER NOT NULL DEFAULT 0,
  note TEXT NOT NULL DEFAULT '',
  version INTEGER NOT NULL DEFAULT 1,
  updated_at INTEGER NOT NULL,
  updated_by TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS examples_owner ON examples(owner, updated_at);
CREATE INDEX IF NOT EXISTS examples_published ON examples(updated_at) WHERE published IS NOT NULL;

CREATE TABLE IF NOT EXISTS revisions (
  example_id TEXT NOT NULL REFERENCES examples(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  status TEXT NOT NULL,
  draft TEXT,
  published TEXT,
  removal_requested INTEGER NOT NULL,
  note TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  updated_by TEXT NOT NULL,
  PRIMARY KEY (example_id, version)
);

CREATE TRIGGER IF NOT EXISTS examples_record_initial
AFTER INSERT ON examples
BEGIN
  INSERT INTO revisions
  VALUES (new.id, new.version, new.status, new.draft, new.published,
          new.removal_requested, new.note, new.updated_at, new.updated_by);
END;

CREATE TRIGGER IF NOT EXISTS examples_record_change
AFTER UPDATE OF version ON examples
BEGIN
  INSERT INTO revisions
  VALUES (new.id, new.version, new.status, new.draft, new.published,
          new.removal_requested, new.note, new.updated_at, new.updated_by);
END;
