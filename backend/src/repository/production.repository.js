import { getDatabase } from '../config/database.js';

export function findAllProductions({ date, producerId } = {}) {
  const db = getDatabase();
  const conditions = [];
  const params = [];

  if (date) {
    conditions.push("substr(p.recorded_at, 1, 10) = ?");
    params.push(date);
  }
  if (producerId) {
    conditions.push('p.producer_id = ?');
    params.push(producerId);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return db
    .prepare(`
      SELECT p.*, u.full_name AS producer_name
      FROM productions p
      JOIN users u ON u.id = p.producer_id
      ${whereClause}
      ORDER BY p.recorded_at DESC
    `)
    .all(...params);
}

export function findProductionById(id) {
  const db = getDatabase();
  return db
    .prepare(`
      SELECT p.*, u.full_name AS producer_name
      FROM productions p
      JOIN users u ON u.id = p.producer_id
      WHERE p.id = ?
    `)
    .get(id);
}

export function insertProduction({ id, producerId, pacaPeq, pacaGra, shiftNote, recordedAt, now }) {
  const db = getDatabase();
  db.prepare(`
    INSERT INTO productions (id, producer_id, paca_peq, paca_gra, shift_note, recorded_at, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, producerId, pacaPeq, pacaGra, shiftNote || '', recordedAt || now, now, now);
  return findProductionById(id);
}
