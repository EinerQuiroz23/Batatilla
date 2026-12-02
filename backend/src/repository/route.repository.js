import { getDatabase } from '../config/database.js';

const BASE_ROUTE_SELECT = `
  SELECT
    r.*,
    u.full_name AS vendor_name,
    u.username AS vendor_username,
    s.name AS sector_name,
    s.description AS sector_description,
    s.color AS sector_color,
    s.center_lat,
    s.center_lng,
    s.map_x,
    s.map_y
  FROM daily_routes r
  JOIN users u ON u.id = r.vendor_id
  JOIN sectors s ON s.id = r.sector_id
`;

export function findRoutes({ routeDate, vendorId } = {}) {
  const db = getDatabase();
  const conditions = [];
  const params = [];

  if (routeDate) {
    conditions.push('r.route_date = ?');
    params.push(routeDate);
  }
  if (vendorId) {
    conditions.push('r.vendor_id = ?');
    params.push(vendorId);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  return db.prepare(`${BASE_ROUTE_SELECT} ${whereClause} ORDER BY r.route_date DESC, r.created_at DESC`).all(...params);
}

export function findRouteById(id) {
  const db = getDatabase();
  return db.prepare(`${BASE_ROUTE_SELECT} WHERE r.id = ?`).get(id);
}

export function findRouteByDateAndSector(routeDate, sectorId) {
  const db = getDatabase();
  return db
    .prepare(`${BASE_ROUTE_SELECT} WHERE r.route_date = ? AND r.sector_id = ?`)
    .get(routeDate, sectorId);
}

export function insertRoute({ id, routeDate, vendorId, sectorId, assignedBy, initialCash = 0, now }) {
  const db = getDatabase();
  db.prepare(`
    INSERT INTO daily_routes (
      id, route_date, vendor_id, sector_id, assigned_by, status,
      initial_cash,
      initial_paca_peq, initial_paca_gra, initial_balde,
      remaining_paca_peq, remaining_paca_gra, remaining_balde,
      created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, 'asignada', ?, 0, 0, 0, 0, 0, 0, ?, ?)
  `).run(id, routeDate, vendorId, sectorId, assignedBy, initialCash, now, now);
  return findRouteById(id);
}

export function updateRouteStart(id, { pacaPeq, pacaGra, balde, now }) {
  const db = getDatabase();
  db.prepare(`
    UPDATE daily_routes
    SET status = 'en_ruta',
        initial_paca_peq = ?,
        initial_paca_gra = ?,
        initial_balde = ?,
        remaining_paca_peq = ?,
        remaining_paca_gra = ?,
        remaining_balde = ?,
        started_at = COALESCE(started_at, ?),
        updated_at = ?
    WHERE id = ?
  `).run(pacaPeq, pacaGra, balde, pacaPeq, pacaGra, balde, now, now, id);
  return findRouteById(id);
}

export function decrementRouteStock(id, { pacaPeq, pacaGra, balde, now }) {
  const db = getDatabase();
  db.prepare(`
    UPDATE daily_routes
    SET remaining_paca_peq = MAX(0, remaining_paca_peq - ?),
        remaining_paca_gra = MAX(0, remaining_paca_gra - ?),
        remaining_balde = MAX(0, remaining_balde - ?),
        updated_at = ?
    WHERE id = ?
  `).run(pacaPeq, pacaGra, balde, now, id);
  return findRouteById(id);
}

export function finishRoute(id, now) {
  const db = getDatabase();
  db.prepare(`
    UPDATE daily_routes
    SET status = 'finalizada',
        finished_at = COALESCE(finished_at, ?),
        updated_at = ?
    WHERE id = ?
  `).run(now, now, id);
  return findRouteById(id);
}

export function upsertRouteFromSync(route, now) {
  const db = getDatabase();
  const existing = db.prepare('SELECT id FROM daily_routes WHERE id = ?').get(route.id);
  if (existing) {
    db.prepare(`
      UPDATE daily_routes
      SET status = ?,
          initial_cash = ?,
          initial_paca_peq = ?,
          initial_paca_gra = ?,
          initial_balde = ?,
          remaining_paca_peq = ?,
          remaining_paca_gra = ?,
          remaining_balde = ?,
          started_at = ?,
          finished_at = ?,
          updated_at = ?
      WHERE id = ?
    `).run(
      route.status,
      route.initial_cash || 0,
      route.initial_paca_peq,
      route.initial_paca_gra,
      route.initial_balde,
      route.remaining_paca_peq,
      route.remaining_paca_gra,
      route.remaining_balde,
      route.started_at || null,
      route.finished_at || null,
      route.updated_at || now,
      route.id
    );
  } else {
    db.prepare(`
      INSERT INTO daily_routes (
        id, route_date, vendor_id, sector_id, assigned_by, status,
        initial_cash,
        initial_paca_peq, initial_paca_gra, initial_balde,
        remaining_paca_peq, remaining_paca_gra, remaining_balde,
        started_at, finished_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      route.id,
      route.route_date,
      route.vendor_id,
      route.sector_id,
      route.assigned_by || null,
      route.status || 'asignada',
      route.initial_cash || 0,
      route.initial_paca_peq || 0,
      route.initial_paca_gra || 0,
      route.initial_balde || 0,
      route.remaining_paca_peq || 0,
      route.remaining_paca_gra || 0,
      route.remaining_balde || 0,
      route.started_at || null,
      route.finished_at || null,
      route.created_at || now,
      route.updated_at || now
    );
  }
  return findRouteById(route.id);
}
