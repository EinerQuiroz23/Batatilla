import { getAllProductsLocal } from '../repositories/product.repository';
import { getRouteByIdLocal, saveRouteLocal } from '../repositories/route.repository';
import { getSalesLocal, insertSaleLocal } from '../repositories/sale.repository';
import { enqueueSyncOperation } from '../repositories/sync.repository';
import { createLocalId, getTodayISO } from '../utils/format';

export function getVendorSalesToday(vendorId, routeId = null) {
  return getSalesLocal({ date: getTodayISO(), vendorId, routeId });
}

export function registerSaleLocal({
  routeId,
  user,
  placeName,
  customerNote = '',
  pacaPeq = 0,
  pacaGra = 0,
  balde = 0,
  latitude = null,
  longitude = null
}) {
  const cleanPlace = String(placeName || '').trim();
  if (!cleanPlace) {
    throw new Error('Escribe el lugar o barrio donde realizaste la venta.');
  }

  const route = getRouteByIdLocal(routeId);
  if (!route) {
    throw new Error('Debes tener una ruta activa para registrar ventas.');
  }

  const qPeq = Math.max(0, Number(pacaPeq) || 0);
  const qGra = Math.max(0, Number(pacaGra) || 0);
  const qBalde = Math.max(0, Number(balde) || 0);

  if (qPeq + qGra + qBalde === 0) {
    throw new Error('Selecciona al menos un producto vendido.');
  }

  if (
    qPeq > route.remaining_paca_peq ||
    qGra > route.remaining_paca_gra ||
    qBalde > route.remaining_balde
  ) {
    throw new Error('La cantidad supera lo que te queda disponible en la ruta.');
  }

  const products = getAllProductsLocal();
  const pricePeq = products.find((p) => p.code === 'paca_peq')?.unit_price || 5000;
  const priceGra = products.find((p) => p.code === 'paca_gra')?.unit_price || 9000;
  const priceBalde = products.find((p) => p.code === 'balde')?.unit_price || 12000;

  const totalAmount = qPeq * pricePeq + qGra * priceGra + qBalde * priceBalde;
  const now = new Date().toISOString();

  const sale = {
    id: createLocalId('sal'),
    route_id: route.id,
    vendor_id: user.id,
    vendor_name: user.full_name,
    sector_id: route.sector_id,
    place_name: cleanPlace,
    customer_note: String(customerNote || '').trim(),
    paca_peq: qPeq,
    paca_gra: qGra,
    balde: qBalde,
    total_amount: totalAmount,
    latitude,
    longitude,
    sold_at: now,
    synced: 0
  };

  insertSaleLocal(sale);

  const updatedRoute = {
    ...route,
    remaining_paca_peq: route.remaining_paca_peq - qPeq,
    remaining_paca_gra: route.remaining_paca_gra - qGra,
    remaining_balde: route.remaining_balde - qBalde,
    updated_at: now
  };
  saveRouteLocal(updatedRoute);

  enqueueSyncOperation({
    entityType: 'sale',
    entityId: sale.id,
    action: 'create',
    payload: sale
  });

  return { sale, updatedRoute };
}
