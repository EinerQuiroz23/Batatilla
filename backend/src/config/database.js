import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { env } from './env.js';

let dbInstance = null;

const SCHEMA_SQL = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'vendedor', 'productor')),
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  unit_price INTEGER NOT NULL DEFAULT 0,
  stock_available INTEGER NOT NULL DEFAULT 0,
  producible INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sectors (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#38BDF8',
  center_lat REAL NOT NULL,
  center_lng REAL NOT NULL,
  map_x REAL NOT NULL,
  map_y REAL NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS daily_routes (
  id TEXT PRIMARY KEY,
  route_date TEXT NOT NULL,
  vendor_id TEXT NOT NULL REFERENCES users(id),
  sector_id TEXT NOT NULL REFERENCES sectors(id),
  assigned_by TEXT REFERENCES users(id),
  status TEXT NOT NULL DEFAULT 'asignada' CHECK (status IN ('asignada', 'en_ruta', 'finalizada')),
  initial_cash INTEGER NOT NULL DEFAULT 0,
  initial_paca_peq INTEGER NOT NULL DEFAULT 0,
  initial_paca_gra INTEGER NOT NULL DEFAULT 0,
  initial_balde INTEGER NOT NULL DEFAULT 0,
  remaining_paca_peq INTEGER NOT NULL DEFAULT 0,
  remaining_paca_gra INTEGER NOT NULL DEFAULT 0,
  remaining_balde INTEGER NOT NULL DEFAULT 0,
  started_at TEXT,
  finished_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(route_date, sector_id)
);

CREATE TABLE IF NOT EXISTS route_expenses (
  id TEXT PRIMARY KEY,
  route_id TEXT NOT NULL REFERENCES daily_routes(id),
  vendor_id TEXT NOT NULL REFERENCES users(id),
  description TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'otro',
  amount INTEGER NOT NULL DEFAULT 0,
  reported_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS productions (
  id TEXT PRIMARY KEY,
  producer_id TEXT NOT NULL REFERENCES users(id),
  paca_peq INTEGER NOT NULL DEFAULT 0,
  paca_gra INTEGER NOT NULL DEFAULT 0,
  shift_note TEXT DEFAULT '',
  recorded_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sales (
  id TEXT PRIMARY KEY,
  route_id TEXT NOT NULL REFERENCES daily_routes(id),
  vendor_id TEXT NOT NULL REFERENCES users(id),
  sector_id TEXT REFERENCES sectors(id),
  place_name TEXT NOT NULL,
  customer_note TEXT DEFAULT '',
  paca_peq INTEGER NOT NULL DEFAULT 0,
  paca_gra INTEGER NOT NULL DEFAULT 0,
  balde INTEGER NOT NULL DEFAULT 0,
  total_amount INTEGER NOT NULL DEFAULT 0,
  latitude REAL,
  longitude REAL,
  sold_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sync_logs (
  id TEXT PRIMARY KEY,
  device_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  action TEXT NOT NULL,
  synced_at TEXT NOT NULL
);
`;

export function createDatabase(dbPath = env.dbPath) {
  if (dbPath !== ':memory:') {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const db = new DatabaseSync(dbPath);
  if (dbPath !== ':memory:') {
    db.exec('PRAGMA journal_mode = WAL;');
  }
  db.exec(SCHEMA_SQL);

  // Migraciones automáticas para columnas y tablas nuevas
  try {
    db.exec('ALTER TABLE daily_routes ADD COLUMN initial_cash INTEGER NOT NULL DEFAULT 0;');
  } catch (_) {}

  dbInstance = db;
  return db;
}

export function getDatabase() {
  if (!dbInstance) {
    return createDatabase(env.dbPath);
  }
  return dbInstance;
}

export function closeDatabase() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
