import { getNativeDb, isWebFallback, readWebState, writeWebState } from '../database/sqlite';

export function getSalesLocal({ date, routeId, vendorId } = {}) {
  if (isWebFallback()) {
    return readWebState()
      .sales.filter((s) => {
        const matchDate = !date || s.sold_at.slice(0, 10) === date;
        const matchRoute = !routeId || s.route_id === routeId;
        const matchVendor = !vendorId || s.vendor_id === vendorId;
        return matchDate && matchRoute && matchVendor;
      })
      .sort((a, b) => b.sold_at.localeCompare(a.sold_at));
  }

  const db = getNativeDb();
  const cond = [];
  const params = [];
  if (date) {
    cond.push('substr(sold_at, 1, 10) = ?');
    params.push(date);
  }
  if (routeId) {
    cond.push('route_id = ?');
    params.push(routeId);
  }
  if (vendorId) {
    cond.push('vendor_id = ?');
    params.push(vendorId);
  }
  const where = cond.length > 0 ? `WHERE ${cond.join(' AND ')}` : '';
  return db.getAllSync(`SELECT * FROM sales ${where} ORDER BY sold_at DESC`, params);
}

export function insertSaleLocal(sale) {
  if (isWebFallback()) {
    const state = readWebState();
    state.sales.unshift(sale);
    writeWebState(state);
    return sale;
  }

  getNativeDb().runSync(
    `INSERT OR REPLACE INTO sales (
      id, route_id, vendor_id, vendor_name, sector_id, place_name, customer_note,
      paca_peq, paca_gra, balde, total_amount, latitude, longitude, sold_at, synced
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      sale.id,
      sale.route_id,
      sale.vendor_id,
      sale.vendor_name || '',
      sale.sector_id || null,
      sale.place_name,
      sale.customer_note || '',
      sale.paca_peq,
      sale.paca_gra,
      sale.balde,
      sale.total_amount,
      sale.latitude ?? null,
      sale.longitude ?? null,
      sale.sold_at,
      sale.synced ? 1 : 0
    ]
  );
  return sale;
}
