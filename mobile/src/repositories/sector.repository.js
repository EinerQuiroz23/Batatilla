import { getNativeDb, isWebFallback, readWebState, writeWebState } from '../database/sqlite';

export function getAllSectorsLocal() {
  if (isWebFallback()) {
    return readWebState().sectors;
  }
  return getNativeDb().getAllSync('SELECT * FROM sectors ORDER BY name ASC');
}

export function getSectorByIdLocal(id) {
  if (isWebFallback()) {
    return readWebState().sectors.find((s) => s.id === id) || null;
  }
  return getNativeDb().getFirstSync('SELECT * FROM sectors WHERE id = ?', [id]);
}

export function replaceSectorsLocal(sectors) {
  if (!Array.isArray(sectors) || sectors.length === 0) return;
  if (isWebFallback()) {
    const state = readWebState();
    state.sectors = sectors;
    writeWebState(state);
    return;
  }
  const db = getNativeDb();
  for (const s of sectors) {
    db.runSync(
      `INSERT OR REPLACE INTO sectors (id, name, description, color, center_lat, center_lng, map_x, map_y, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [s.id, s.name, s.description, s.color, s.center_lat, s.center_lng, s.map_x, s.map_y, s.updated_at]
    );
  }
}
