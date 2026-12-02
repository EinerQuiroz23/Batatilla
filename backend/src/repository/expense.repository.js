import { getDatabase } from '../config/database.js';

export function findExpenses({ date, vendorId, routeId } = {}) {
  const db = getDatabase();
  const conditions = [];
  const params = [];

  if (date) {
    conditions.push("substr(e.reported_at, 1, 10) = ?");
    params.push(date);
  }
  if (vendorId) {
    conditions.push('e.vendor_id = ?');
    params.push(vendorId);
  }
  if (routeId) {
    conditions.push('e.route_id = ?');
    params.push(routeId);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return db
    .prepare(`
      SELECT e.*, u.full_name AS vendor_name, r.sector_id
      FROM route_expenses e
      JOIN users u ON u.id = e.vendor_id
      JOIN daily_routes r ON r.id = e.route_id
      ${whereClause}
      ORDER BY e.reported_at DESC
    `)
    .all(...params);
}

export function findExpenseById(id) {
  const db = getDatabase();
  return db
    .prepare(`
      SELECT e.*, u.full_name AS vendor_name
      FROM route_expenses e
      JOIN users u ON u.id = e.vendor_id
      WHERE e.id = ?
    `)
    .get(id);
}

export function insertExpense({ id, routeId, vendorId, description, category = 'otro', amount, reportedAt, now }) {
  const db = getDatabase();
  db.prepare(`
    INSERT INTO route_expenses (id, route_id, vendor_id, description, category, amount, reported_at, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, routeId, vendorId, description, category, amount, reportedAt || now, now, now);
  return findExpenseById(id);
}
