import { getNativeDb, isWebFallback, readWebState, writeWebState } from '../database/sqlite';

export function getAllProductsLocal() {
  if (isWebFallback()) {
    return readWebState().products;
  }
  return getNativeDb().getAllSync('SELECT * FROM products ORDER BY name ASC');
}

export function getProductByCodeLocal(code) {
  if (isWebFallback()) {
    return readWebState().products.find((p) => p.code === code) || null;
  }
  return getNativeDb().getFirstSync('SELECT * FROM products WHERE code = ?', [code]);
}

export function adjustProductStockLocal(code, delta) {
  const now = new Date().toISOString();
  if (isWebFallback()) {
    const state = readWebState();
    state.products = state.products.map((p) =>
      p.code === code
        ? { ...p, stock_available: Math.max(0, p.stock_available + delta), updated_at: now }
        : p
    );
    writeWebState(state);
    return;
  }

  getNativeDb().runSync(
    'UPDATE products SET stock_available = MAX(0, stock_available + ?), updated_at = ? WHERE code = ?',
    [delta, now, code]
  );
}

export function replaceProductsLocal(products) {
  if (!Array.isArray(products) || products.length === 0) return;
  if (isWebFallback()) {
    const state = readWebState();
    state.products = products;
    writeWebState(state);
    return;
  }
  const db = getNativeDb();
  for (const p of products) {
    db.runSync(
      `INSERT OR REPLACE INTO products (id, code, name, unit_price, stock_available, producible, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [p.id, p.code, p.name, p.unit_price, p.stock_available, p.producible, p.updated_at]
    );
  }
}
