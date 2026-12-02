import { getDatabase } from '../config/database.js';

export function findAllSectors() {
  const db = getDatabase();
  return db.prepare('SELECT * FROM sectors ORDER BY name ASC').all();
}

export function findSectorById(id) {
  const db = getDatabase();
  return db.prepare('SELECT * FROM sectors WHERE id = ?').get(id);
}
