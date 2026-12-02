import crypto from 'node:crypto';
import { getDatabase } from './database.js';
import { hashPassword } from '../utils/crypto.js';

export function seedDatabase(db = getDatabase()) {
  const now = new Date().toISOString();

  const existingUsers = db.prepare('SELECT COUNT(*) as total FROM users').get();
  if (existingUsers.total === 0) {
    const insertUser = db.prepare(`
      INSERT INTO users (id, username, full_name, password_hash, role, active, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, 1, ?, ?)
    `);

    const defaultUsers = [
      ['usr-admin-1', 'admin', 'Administrador Batatilla', hashPassword('123456'), 'admin'],
      ['usr-cajera-1', 'cajera', 'Cajera Principal', hashPassword('123456'), 'admin'],
      ['usr-vend-1', 'vendedor1', 'Carlos Mena (Ruta)', hashPassword('123456'), 'vendedor'],
      ['usr-vend-2', 'vendedor2', 'Luis Córdoba (Ruta)', hashPassword('123456'), 'vendedor'],
      ['usr-prod-1', 'productor1', 'María Mosquera (Planta)', hashPassword('123456'), 'productor']
    ];

    for (const [id, username, fullName, passwordHash, role] of defaultUsers) {
      insertUser.run(id, username, fullName, passwordHash, role, now, now);
    }
  }

  const existingProducts = db.prepare('SELECT COUNT(*) as total FROM products').get();
  if (existingProducts.total === 0) {
    const insertProduct = db.prepare(`
      INSERT INTO products (id, code, name, unit_price, stock_available, producible, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const products = [
      ['prd-paca-peq', 'paca_peq', 'Paca Pequeña', 5000, 120, 1],
      ['prd-paca-gra', 'paca_gra', 'Paca Grande', 9000, 80, 1],
      ['prd-balde', 'balde', 'Balde de Agua', 12000, 45, 0]
    ];

    for (const [id, code, name, unitPrice, stockAvailable, producible] of products) {
      insertProduct.run(id, code, name, unitPrice, stockAvailable, producible, now);
    }
  }

  const existingSectors = db.prepare('SELECT COUNT(*) as total FROM sectors').get();
  if (existingSectors.total === 0) {
    const insertSector = db.prepare(`
      INSERT INTO sectors (id, name, description, color, center_lat, center_lng, map_x, map_y, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const sectors = [
      ['sec-centro', 'Barrio Centro', 'Parque principal, comercio y alcaldía de Acandí', '#0284C7', 8.5119, -77.2784, 52, 48],
      ['sec-playona', 'La Playona y Costa', 'Franja costera, hoteles y zona turística', '#0EA5E9', 8.5162, -77.2745, 72, 26],
      ['sec-progreso', 'El Progreso', 'Sector suroriental y vía hacia el estadio', '#38BDF8', 8.5072, -77.2752, 66, 70],
      ['sec-floresta', 'La Floresta', 'Zona residencial norte cerca al río Acandí', '#0369A1', 8.5150, -77.2830, 32, 34],
      ['sec-aeropuerto', 'Sector Aeropuerto', 'Vía al aeropuerto Alcides Fernández y salidas', '#64748B', 8.5045, -77.2825, 28, 72],
      ['sec-muelle', 'Muelle y Puerto', 'Embarcadero principal y bodegas pesqueras', '#0284C7', 8.5135, -77.2725, 82, 44]
    ];

    for (const [id, name, description, color, lat, lng, mapX, mapY] of sectors) {
      insertSector.run(id, name, description, color, lat, lng, mapX, mapY, now);
    }
  }

  // Crear rutas de muestra para hoy si no existen rutas aún
  const existingRoutes = db.prepare('SELECT COUNT(*) as total FROM daily_routes').get();
  if (existingRoutes.total === 0) {
    const today = now.slice(0, 10);
    db.prepare(`
      INSERT INTO daily_routes (
        id, route_date, vendor_id, sector_id, assigned_by, status,
        initial_cash,
        initial_paca_peq, initial_paca_gra, initial_balde,
        remaining_paca_peq, remaining_paca_gra, remaining_balde,
        created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, 'asignada', 50000, 0, 0, 0, 0, 0, 0, ?, ?)
    `).run(
      `rte-${crypto.randomUUID().slice(0, 8)}`,
      today,
      'usr-vend-1',
      'sec-centro',
      'usr-admin-1',
      now,
      now
    );
  }
}
