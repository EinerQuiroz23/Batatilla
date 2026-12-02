import { getTodayISO, simpleLocalHash } from '../utils/format';
import { getNativeDb, initLocalDatabase, isWebFallback, readWebState, writeWebState } from './sqlite';

export function seedLocalDatabase() {
  initLocalDatabase();
  const now = new Date().toISOString();
  const today = getTodayISO();

  const defaultUsers = [
    { id: 'usr-admin-1', username: 'admin', full_name: 'Administrador Batatilla', role: 'admin' },
    { id: 'usr-cajera-1', username: 'cajera', full_name: 'Cajera Principal', role: 'admin' },
    { id: 'usr-vend-1', username: 'vendedor1', full_name: 'Carlos Mena (Ruta)', role: 'vendedor' },
    { id: 'usr-vend-2', username: 'vendedor2', full_name: 'Luis Córdoba (Ruta)', role: 'vendedor' },
    { id: 'usr-prod-1', username: 'productor1', full_name: 'María Mosquera (Planta)', role: 'productor' }
  ].map((u) => ({
    ...u,
    local_pass_hash: simpleLocalHash('123456'),
    active: 1,
    updated_at: now
  }));

  const defaultProducts = [
    { id: 'prd-paca-peq', code: 'paca_peq', name: 'Paca Pequeña', unit_price: 5000, stock_available: 120, producible: 1, updated_at: now },
    { id: 'prd-paca-gra', code: 'paca_gra', name: 'Paca Grande', unit_price: 9000, stock_available: 80, producible: 1, updated_at: now },
    { id: 'prd-balde', code: 'balde', name: 'Balde de Agua', unit_price: 12000, stock_available: 45, producible: 0, updated_at: now }
  ];

  const defaultSectors = [
    { id: 'sec-centro', name: 'Barrio Centro', description: 'Parque principal, comercio y alcaldía de Acandí', color: '#0284C7', center_lat: 8.5119, center_lng: -77.2784, map_x: 52, map_y: 48, updated_at: now },
    { id: 'sec-playona', name: 'La Playona y Costa', description: 'Franja costera, hoteles y zona turística', color: '#0EA5E9', center_lat: 8.5162, center_lng: -77.2745, map_x: 72, map_y: 26, updated_at: now },
    { id: 'sec-progreso', name: 'El Progreso', description: 'Sector suroriental y vía hacia el estadio', color: '#38BDF8', center_lat: 8.5072, center_lng: -77.2752, map_x: 66, map_y: 70, updated_at: now },
    { id: 'sec-floresta', name: 'La Floresta', description: 'Zona residencial norte cerca al río Acandí', color: '#0369A1', center_lat: 8.5150, center_lng: -77.2830, map_x: 32, map_y: 34, updated_at: now },
    { id: 'sec-aeropuerto', name: 'Sector Aeropuerto', description: 'Vía al aeropuerto Alcides Fernández y salidas', color: '#64748B', center_lat: 8.5045, center_lng: -77.2825, map_x: 28, map_y: 72, updated_at: now },
    { id: 'sec-muelle', name: 'Muelle y Puerto', description: 'Embarcadero principal y bodegas pesqueras', color: '#0284C7', center_lat: 8.5135, center_lng: -77.2725, map_x: 82, map_y: 44, updated_at: now }
  ];

  const defaultRoute = {
    id: `rte-seed-${today}`,
    route_date: today,
    vendor_id: 'usr-vend-1',
    vendor_name: 'Carlos Mena (Ruta)',
    sector_id: 'sec-centro',
    sector_name: 'Barrio Centro',
    sector_color: '#0284C7',
    status: 'asignada',
    initial_cash: 50000,
    initial_paca_peq: 0,
    initial_paca_gra: 0,
    initial_balde: 0,
    remaining_paca_peq: 0,
    remaining_paca_gra: 0,
    remaining_balde: 0,
    started_at: null,
    finished_at: null,
    created_at: now,
    updated_at: now
  };

  if (isWebFallback()) {
    const state = readWebState();
    if (state.users.length === 0) state.users = defaultUsers;
    if (state.products.length === 0) state.products = defaultProducts;
    if (state.sectors.length === 0) state.sectors = defaultSectors;
    if (state.daily_routes.length === 0) state.daily_routes = [defaultRoute];
    writeWebState(state);
    return;
  }

  const db = getNativeDb();
  const userCount = db.getFirstSync('SELECT COUNT(*) AS total FROM users').total;
  if (userCount === 0) {
    for (const u of defaultUsers) {
      db.runSync(
        'INSERT INTO users (id, username, full_name, local_pass_hash, role, active, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [u.id, u.username, u.full_name, u.local_pass_hash, u.role, u.active, u.updated_at]
      );
    }
  }

  const prodCount = db.getFirstSync('SELECT COUNT(*) AS total FROM products').total;
  if (prodCount === 0) {
    for (const p of defaultProducts) {
      db.runSync(
        'INSERT INTO products (id, code, name, unit_price, stock_available, producible, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [p.id, p.code, p.name, p.unit_price, p.stock_available, p.producible, p.updated_at]
      );
    }
  }

  const secCount = db.getFirstSync('SELECT COUNT(*) AS total FROM sectors').total;
  if (secCount === 0) {
    for (const s of defaultSectors) {
      db.runSync(
        'INSERT INTO sectors (id, name, description, color, center_lat, center_lng, map_x, map_y, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [s.id, s.name, s.description, s.color, s.center_lat, s.center_lng, s.map_x, s.map_y, s.updated_at]
      );
    }
  }

  const routeCount = db.getFirstSync('SELECT COUNT(*) AS total FROM daily_routes').total;
  if (routeCount === 0) {
    db.runSync(
      `INSERT INTO daily_routes (
        id, route_date, vendor_id, vendor_name, sector_id, sector_name, sector_color,
        status, initial_cash, initial_paca_peq, initial_paca_gra, initial_balde,
        remaining_paca_peq, remaining_paca_gra, remaining_balde,
        started_at, finished_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        defaultRoute.id,
        defaultRoute.route_date,
        defaultRoute.vendor_id,
        defaultRoute.vendor_name,
        defaultRoute.sector_id,
        defaultRoute.sector_name,
        defaultRoute.sector_color,
        defaultRoute.status,
        defaultRoute.initial_cash || 50000,
        0, 0, 0, 0, 0, 0,
        null, null,
        defaultRoute.created_at,
        defaultRoute.updated_at
      ]
    );
  }
}
