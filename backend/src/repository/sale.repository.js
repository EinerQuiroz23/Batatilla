import { getDatabase } from '../config/database.js';

export function findSales({ date, vendorId, routeId } = {}) {
  const db = getDatabase();
  const conditions = [];
  const params = [];

  if (date) {
    conditions.push("substr(s.sold_at, 1, 10) = ?");
    params.push(date);
  }
  if (vendorId) {
    conditions.push('s.vendor_id = ?');
    params.push(vendorId);
  }
  if (routeId) {
    conditions.push('s.route_id = ?');
    params.push(routeId);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return db
    .prepare(`
      SELECT s.*, u.full_name AS vendor_name, sec.name AS sector_name
      FROM sales s
      JOIN users u ON u.id = s.vendor_id
      LEFT JOIN sectors sec ON sec.id = s.sector_id
      ${whereClause}
      ORDER BY s.sold_at DESC
    `)
    .all(...params);
}

export function findSaleById(id) {
  const db = getDatabase();
  return db
    .prepare(`
      SELECT s.*, u.full_name AS vendor_name, sec.name AS sector_name
      FROM sales s
      JOIN users u ON u.id = s.vendor_id
      LEFT JOIN sectors sec ON sec.id = s.sector_id
      WHERE s.id = ?
    `)
    .get(id);
}

export function insertSale({
  id,
  routeId,
  vendorId,
  sectorId,
  placeName,
  customerNote,
  pacaPeq,
  pacaGra,
  balde,
  totalAmount,
  latitude,
  longitude,
  soldAt,
  now
}) {
  const db = getDatabase();
  db.prepare(`
    INSERT INTO sales (
      id, route_id, vendor_id, sector_id, place_name, customer_note,
      paca_peq, paca_gra, balde, total_amount, latitude, longitude,
      sold_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    routeId,
    vendorId,
    sectorId || null,
    placeName,
    customerNote || '',
    pacaPeq,
    pacaGra,
    balde,
    totalAmount,
    latitude ?? null,
    longitude ?? null,
    soldAt || now,
    now,
    now
  );
  return findSaleById(id);
}
