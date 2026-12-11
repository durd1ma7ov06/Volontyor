'use strict';
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const file = process.env.DB_FILE || path.join(__dirname, '..', 'data', 'urdu.db');
fs.mkdirSync(path.dirname(file), { recursive: true });

const db = new Database(file);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id         INTEGER PRIMARY KEY,
  login      TEXT NOT NULL UNIQUE COLLATE NOCASE,
  pass       TEXT NOT NULL,
  role       TEXT NOT NULL DEFAULT 'volunteer' CHECK (role IN ('volunteer','organizer','admin')),
  name       TEXT NOT NULL DEFAULT '',
  faculty    TEXT NOT NULL DEFAULT '',
  grp        TEXT NOT NULL DEFAULT '',
  phone      TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS events (
  id         INTEGER PRIMARY KEY,
  title      TEXT NOT NULL,                 -- JSON {uz,ru,en}
  descr      TEXT NOT NULL DEFAULT '{}',    -- JSON {uz,ru,en}
  cat        TEXT NOT NULL DEFAULT 'campus' CHECK (cat IN ('campus','city','mahalla','online')),
  date       TEXT NOT NULL,                 -- YYYY-MM-DD
  time       TEXT NOT NULL DEFAULT '',
  place      TEXT NOT NULL DEFAULT '',
  org        TEXT NOT NULL DEFAULT '',
  cap        INTEGER NOT NULL DEFAULT 0,    -- 0 = cheklovsiz
  hours      REAL NOT NULL DEFAULT 0,
  featured   INTEGER NOT NULL DEFAULT 0,
  owner_id   INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_events_date ON events(date);

CREATE TABLE IF NOT EXISTS applications (
  id         INTEGER PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_id   INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  status     TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','done','cancelled')),
  hours      REAL NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE (user_id, event_id)
);
CREATE INDEX IF NOT EXISTS idx_app_event ON applications(event_id);

CREATE TABLE IF NOT EXISTS certs (
  code      TEXT PRIMARY KEY,
  user_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_id  INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  hours     REAL NOT NULL,
  issued_at INTEGER NOT NULL,
  UNIQUE (user_id, event_id)
);

CREATE TABLE IF NOT EXISTS news (
  id    INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  body  TEXT NOT NULL,
  date  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS courses (
  id       INTEGER PRIMARY KEY,
  title    TEXT NOT NULL,
  descr    TEXT NOT NULL DEFAULT '{}',
  required INTEGER NOT NULL DEFAULT 0,
  coins    INTEGER NOT NULL DEFAULT 0,
  lessons  TEXT NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS progress (
  user_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  lesson    INTEGER NOT NULL,
  PRIMARY KEY (user_id, course_id, lesson)
);

CREATE TABLE IF NOT EXISTS market (
  id    INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  descr TEXT NOT NULL DEFAULT '{}',
  cost  INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
  id         INTEGER PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_id    INTEGER,
  title      TEXT NOT NULL,
  cost       INTEGER NOT NULL,
  status     TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','given')),
  created_at INTEGER NOT NULL
);
`);

module.exports = db;
