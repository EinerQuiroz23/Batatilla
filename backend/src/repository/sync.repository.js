import crypto from 'node:crypto';
import { getDatabase } from '../config/database.js';

export function logSyncOperation({ deviceId, userId, entityType, entityId, action, now }) {
  const db = getDatabase();
  const id = `syn-${crypto.randomUUID().slice(0, 12)}`;
  db.prepare(`
    INSERT INTO sync_logs (id, device_id, user_id, entity_type, entity_id, action, synced_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, deviceId, userId, entityType, entityId, action, now);
}

export function getSyncSnapshot(date) {
  const db = getDatabase();
  return {
    users: db
      .prepare('SELECT id, username, full_name, role, active, updated_at FROM users WHERE active = 1')
      .all(),
    products: db.prepare('SELECT * FROM products').all(),
    sectors: db.prepare('SELECT * FROM sectors').all(),
    routes: db.prepare('SELECT * FROM daily_routes WHERE route_date = ?').all(date),
    sales: db.prepare("SELECT * FROM sales WHERE substr(sold_at, 1, 10) = ?").all(date),
    expenses: db.prepare("SELECT * FROM route_expenses WHERE substr(reported_at, 1, 10) = ?").all(date),
    productions: db.prepare("SELECT * FROM productions WHERE substr(recorded_at, 1, 10) = ?").all(date)
  };
}
