import { Platform } from 'react-native';
import { LOCAL_SCHEMA_SQL } from './schema';

const WEB_STORAGE_KEY = 'agua_batatilla_offline_db_v1';

let nativeDb = null;

function getDefaultWebState() {
  return {
    users: [],
    products: [],
    sectors: [],
    daily_routes: [],
    productions: [],
    sales: [],
    route_expenses: [],
    sync_queue: [],
    app_session: {}
  };
}

let webMemoryFallback = getDefaultWebState();

export function isWebFallback() {
  return Platform.OS === 'web';
}

export function initLocalDatabase() {
  if (isWebFallback()) {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = window.localStorage.getItem(WEB_STORAGE_KEY);
        if (!raw) {
          window.localStorage.setItem(WEB_STORAGE_KEY, JSON.stringify(getDefaultWebState()));
        }
      }
    } catch {
      // Usa fallback en memoria si localStorage no está disponible
    }
    return null;
  }

  if (!nativeDb) {
    // Carga dinámica para no romper entorno web
    const SQLite = require('expo-sqlite');
    nativeDb = SQLite.openDatabaseSync('agua_batatilla.db');
    nativeDb.execSync(LOCAL_SCHEMA_SQL);
    try {
      nativeDb.execSync('ALTER TABLE daily_routes ADD COLUMN initial_cash INTEGER NOT NULL DEFAULT 0;');
    } catch (_) {}
  }
  return nativeDb;
}

export function getNativeDb() {
  if (!nativeDb) {
    return initLocalDatabase();
  }
  return nativeDb;
}

export function readWebState() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(WEB_STORAGE_KEY);
      return raw ? { ...getDefaultWebState(), ...JSON.parse(raw) } : getDefaultWebState();
    }
  } catch {
    // Fallback
  }
  return webMemoryFallback;
}

export function writeWebState(nextState) {
  webMemoryFallback = nextState;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(WEB_STORAGE_KEY, JSON.stringify(nextState));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function getSessionValue(key) {
  if (isWebFallback()) {
    const state = readWebState();
    return state.app_session[key] ?? null;
  }
  const db = getNativeDb();
  const row = db.getFirstSync('SELECT value FROM app_session WHERE key = ?', [key]);
  return row ? row.value : null;
}

export function setSessionValue(key, value) {
  if (isWebFallback()) {
    const state = readWebState();
    state.app_session[key] = value;
    writeWebState(state);
    return;
  }
  const db = getNativeDb();
  db.runSync(
    'INSERT OR REPLACE INTO app_session (key, value) VALUES (?, ?)',
    [key, String(value)]
  );
}

export function removeSessionValue(key) {
  if (isWebFallback()) {
    const state = readWebState();
    delete state.app_session[key];
    writeWebState(state);
    return;
  }
  const db = getNativeDb();
  db.runSync('DELETE FROM app_session WHERE key = ?', [key]);
}
