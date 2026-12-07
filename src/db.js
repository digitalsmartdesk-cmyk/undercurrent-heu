'use strict';
// SQLite via Node's built-in node:sqlite. secure_delete makes SQLite overwrite
// deleted content, so "Delete" and "Delete everything" do not leave readable
// pages behind in the database file.

const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id          INTEGER PRIMARY KEY,
  email_hash  TEXT NOT NULL UNIQUE,
  created_at  INTEGER NOT NULL
);

-- A session exists from the age gate onwards. user_id is set after sign-in.
-- Only a yes/no outcome of the age gate is stored, never the date of birth.
CREATE TABLE IF NOT EXISTS sessions (
  token_hash  TEXT PRIMARY KEY,
  user_id     INTEGER REFERENCES users(id) ON DELETE CASCADE,
  adult       INTEGER NOT NULL DEFAULT 0,
  age_denied  INTEGER NOT NULL DEFAULT 0,
  created_at  INTEGER NOT NULL,
  expires_at  INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS login_tokens (
  token_hash  TEXT PRIMARY KEY,
  email_hash  TEXT NOT NULL,
  expires_at  INTEGER NOT NULL,
  used_at     INTEGER
);

-- One row per attempt at a test: kind 'first' or 'retake' (one of each at most).
CREATE TABLE IF NOT EXISTS attempts (
  id            INTEGER PRIMARY KEY,
  user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  test_num      INTEGER NOT NULL,
  kind          TEXT NOT NULL CHECK (kind IN ('first','retake')),
  status        TEXT NOT NULL CHECK (status IN ('awaiting_payment','in_progress','completed')),
  created_at    INTEGER NOT NULL,
  paid_at       INTEGER,
  completed_at  INTEGER,
  UNIQUE (user_id, test_num, kind)
);

-- Answers of an unfinished attempt, encrypted. Removed when the sheet is written.
CREATE TABLE IF NOT EXISTS answers (
  attempt_id  INTEGER NOT NULL REFERENCES attempts(id) ON DELETE CASCADE,
  q_num       INTEGER NOT NULL,
  label_enc   TEXT NOT NULL,
  PRIMARY KEY (attempt_id, q_num)
);

-- The choice sheet, encrypted. Unsaved sheets carry expires_at and are purged.
CREATE TABLE IF NOT EXISTS sheets (
  attempt_id  INTEGER PRIMARY KEY REFERENCES attempts(id) ON DELETE CASCADE,
  body_enc    TEXT NOT NULL,
  saved       INTEGER NOT NULL DEFAULT 0,
  created_at  INTEGER NOT NULL,
  expires_at  INTEGER
);

-- Payment orders. attempt_id becomes NULL when the account is deleted, so a late
-- webhook can still be matched (and refunded) without any link to a person.
CREATE TABLE IF NOT EXISTS payment_orders (
  id            TEXT PRIMARY KEY,
  provider      TEXT NOT NULL,
  provider_ref  TEXT UNIQUE,
  attempt_id    INTEGER REFERENCES attempts(id) ON DELETE SET NULL,
  amount_paise  INTEGER NOT NULL,
  status        TEXT NOT NULL CHECK (status IN ('created','paid','closed')),
  payment_ref   TEXT,
  created_at    INTEGER NOT NULL,
  expires_at    INTEGER NOT NULL,
  paid_at       INTEGER,
  last_checked  INTEGER
);

CREATE INDEX IF NOT EXISTS idx_attempts_user ON attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_attempt ON payment_orders(attempt_id);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
`;

function openDb(file) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec('PRAGMA foreign_keys = ON; PRAGMA secure_delete = ON;');
  if (file !== ':memory:') db.exec('PRAGMA journal_mode = WAL;');
  db.exec(SCHEMA);
  return db;
}

function tx(db, fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const r = fn();
    db.exec('COMMIT');
    return r;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

module.exports = { openDb, tx };
