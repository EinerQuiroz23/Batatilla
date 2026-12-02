import crypto from 'node:crypto';
import { findProductByCode } from '../repository/product.repository.js';
import { decrementRouteStock, findRouteById } from '../repository/route.repository.js';
import { findSaleById, findSales, insertSale } from '../repository/sale.repository.js';
import { BadRequestError, ForbiddenError, NotFoundError } from '../utils/errors.js';

export function listSales({ date, routeId, user }) {
  if (user.role === 'vendedor') {
    return findSales({ date, routeId, vendorId: user.id });
  }
  return findSales({ date, routeId });
}

export function registerSale(
  { id, routeId, placeName, customerNote = '', pacaPeq = 0, pacaGra = 0, balde = 0, latitude = null, longitude = null, soldAt },
  user
) {
  if (id) {
    const existing = findSaleById(id);
    if (existing) return existing;
  }

  const route = findRouteById(routeId);
  if (!route) {
    throw new NotFoundError('Ruta no encontrada para registrar la venta.');
  }

  if (user.role === 'vendedor' && route.vendor_id !== user.id) {
    throw new ForbiddenError('Solo puedes registrar ventas en tu ruta asignada.');
  }

  const qtyPeq = Math.max(0, Number(pacaPeq) || 0);
  const qtyGra = Math.max(0, Number(pacaGra) || 0);
  const qtyBalde = Math.max(0, Number(balde) || 0);

  if (qtyPeq + qtyGra + qtyBalde === 0) {
    throw new BadRequestError('La venta debe incluir al menos un producto.');
  }

  if (
    qtyPeq > route.remaining_paca_peq ||
    qtyGra > route.remaining_paca_gra ||
    qtyBalde > route.remaining_balde
  ) {
    throw new BadRequestError('La cantidad vendida supera el inventario disponible en la ruta.');
  }

  const pricePeq = findProductByCode('paca_peq')?.unit_price || 5000;
  const priceGra = findProductByCode('paca_gra')?.unit_price || 9000;
  const priceBalde = findProductByCode('balde')?.unit_price || 12000;
  const totalAmount = qtyPeq * pricePeq + qtyGra * priceGra + qtyBalde * priceBalde;

  const now = new Date().toISOString();
  const sale = insertSale({
    id: id || `sal-${crypto.randomUUID().slice(0, 8)}`,
    routeId,
    vendorId: route.vendor_id,
    sectorId: route.sector_id,
    placeName: String(placeName).trim(),
    customerNote: String(customerNote).trim(),
    pacaPeq: qtyPeq,
    pacaGra: qtyGra,
    balde: qtyBalde,
    totalAmount,
    latitude,
    longitude,
    soldAt: soldAt || now,
    now
  });

  decrementRouteStock(routeId, { pacaPeq: qtyPeq, pacaGra: qtyGra, balde: qtyBalde, now });
  return sale;
}
