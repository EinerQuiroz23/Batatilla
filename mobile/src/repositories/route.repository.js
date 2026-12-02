import { getNativeDb, isWebFallback, readWebState, writeWebState } from '../database/sqlite';

export function getRoutesByDateLocal(routeDate, vendorId = null) {
  if (isWebFallback()) {
    return readWebState().daily_routes.filter((r) => {
      const matchDate = !routeDate || r.route_date === routeDate;
      const matchVendor = !vendorId || r.vendor_id === vendorId;
      return matchDate && matchVendor;
    });
  }

  const db = getNativeDb();
  if (vendorId && routeDate) {
    return db.getAllSync(
      'SELECT * FROM daily_routes WHERE route_date = ? AND vendor_id = ? ORDER BY created_at DESC',
      [routeDate, vendorId]
    );
  }
  if (routeDate) {
    return db.getAllSync(
      'SELECT * FROM daily_routes WHERE route_date = ? ORDER BY created_at DESC',
      [routeDate]
    );
  }
  return db.getAllSync('SELECT * FROM daily_routes ORDER BY route_date DESC, created_at DESC');
}

export function getRouteByIdLocal(id) {
  if (isWebFallback()) {
    return readWebState().daily_routes.find((r) => r.id === id) || null;
  }
  return getNativeDb().getFirstSync('SELECT * FROM daily_routes WHERE id = ?', [id]);
}

export function saveRouteLocal(route) {
  if (isWebFallback()) {
    const state = readWebState();
    const idx = state.daily_routes.findIndex((r) => r.id === route.id);
    if (idx >= 0) {
      state.daily_routes[idx] = route;
    } else {
      state.daily_routes.unshift(route);
    }
    writeWebState(state);
    return route;
  }

  getNativeDb().runSync(
    `INSERT OR REPLACE INTO daily_routes (
      id, route_date, vendor_id, vendor_name, sector_id, sector_name, sector_color,
      status, initial_cash, initial_paca_peq, initial_paca_gra, initial_balde,
      remaining_paca_peq, remaining_paca_gra, remaining_balde,
      started_at, finished_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      route.id,
      route.route_date,
      route.vendor_id,
      route.vendor_name || '',
      route.sector_id,
      route.sector_name || '',
      route.sector_color || '#0284C7',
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
      route.created_at,
      route.updated_at
    ]
  );
  return route;
}
