import { getDatabase } from '../config/database.js';

export function findAllProducts() {
  const db = getDatabase();
  return db.prepare('SELECT * FROM products ORDER BY name ASC').all();
}

export function findProductByCode(code) {
  const db = getDatabase();
  return db.prepare('SELECT * FROM products WHERE code = ?').get(code);
}

export function incrementProductStock(code, delta, now) {
  const db = getDatabase();
  db.prepare(`
    UPDATE products
    SET stock_available = MAX(0, stock_available + ?), updated_at = ?
    WHERE code = ?
  `).run(delta, now, code);
  return findProductByCode(code);
}

export function setProductStockAndPrice(code, { stockAvailable, unitPrice }, now) {
  const db = getDatabase();
  const current = findProductByCode(code);
  if (!current) return null;

  db.prepare(`
    UPDATE products
    SET stock_available = ?, unit_price = ?, updated_at = ?
    WHERE code = ?
  `).run(
    stockAvailable ?? current.stock_available,
    unitPrice ?? current.unit_price,
    now,
    code
  );
  return findProductByCode(code);
}
