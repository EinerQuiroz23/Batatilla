export const LOCAL_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  local_pass_hash TEXT NOT NULL,
  role TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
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
  color TEXT NOT NULL,
  center_lat REAL NOT NULL,
  center_lng REAL NOT NULL,
  map_x REAL NOT NULL,
  map_y REAL NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS daily_routes (
  id TEXT PRIMARY KEY,
  route_date TEXT NOT NULL,
  vendor_id TEXT NOT NULL,
  vendor_name TEXT NOT NULL DEFAULT '',
  sector_id TEXT NOT NULL,
  sector_name TEXT NOT NULL DEFAULT '',
  sector_color TEXT NOT NULL DEFAULT '#0284C7',
  status TEXT NOT NULL DEFAULT 'asignada',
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
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS route_expenses (
  id TEXT PRIMARY KEY,
  route_id TEXT NOT NULL,
  vendor_id TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'otro',
  amount INTEGER NOT NULL DEFAULT 0,
  reported_at TEXT NOT NULL,
  synced INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS productions (
  id TEXT PRIMARY KEY,
  producer_id TEXT NOT NULL,
  producer_name TEXT NOT NULL DEFAULT '',
  paca_peq INTEGER NOT NULL DEFAULT 0,
  paca_gra INTEGER NOT NULL DEFAULT 0,
  shift_note TEXT NOT NULL DEFAULT '',
  recorded_at TEXT NOT NULL,
  synced INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS sales (
  id TEXT PRIMARY KEY,
  route_id TEXT NOT NULL,
  vendor_id TEXT NOT NULL,
  vendor_name TEXT NOT NULL DEFAULT '',
  sector_id TEXT,
  place_name TEXT NOT NULL,
  customer_note TEXT NOT NULL DEFAULT '',
  paca_peq INTEGER NOT NULL DEFAULT 0,
  paca_gra INTEGER NOT NULL DEFAULT 0,
  balde INTEGER NOT NULL DEFAULT 0,
  total_amount INTEGER NOT NULL DEFAULT 0,
  latitude REAL,
  longitude REAL,
  sold_at TEXT NOT NULL,
  synced INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS sync_queue (
  queue_id TEXT PRIMARY KEY,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  action TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS app_session (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`;
