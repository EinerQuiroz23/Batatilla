import { ROUTE_STATUS } from '../config/constants';
import {
  adjustProductStockLocal,
  getAllProductsLocal
} from '../repositories/product.repository';
import {
  getRouteByIdLocal,
  getRoutesByDateLocal,
  saveRouteLocal
} from '../repositories/route.repository';
import { getSectorByIdLocal } from '../repositories/sector.repository';
import { enqueueSyncOperation } from '../repositories/sync.repository';
import { getAllUsersLocal } from '../repositories/user.repository';
import { createLocalId, getTodayISO } from '../utils/format';

export function getTodayRoutes(vendorId = null) {
  return getRoutesByDateLocal(getTodayISO(), vendorId);
}

  export function assignRouteLocal({ vendorId, sectorId, routeDate = getTodayISO(), initialCash = 50000 }) {
    const existingRoutes = getRoutesByDateLocal(routeDate);
    const sectorConflict = existingRoutes.find((r) => r.sector_id === sectorId);
    if (sectorConflict) {
      throw new Error(
        `El sector ya fue asignado hoy a ${sectorConflict.vendor_name}. Elige otro sector para evitar cruces.`
      );
    }

    const vendor = getAllUsersLocal().find((u) => u.id === vendorId);
    const sector = getSectorByIdLocal(sectorId);
    if (!vendor || !sector) {
      throw new Error('Vendedor o sector no válido.');
    }

    const now = new Date().toISOString();
    const route = {
      id: createLocalId('rte'),
      route_date: routeDate,
      vendor_id: vendor.id,
      vendor_name: vendor.full_name,
      sector_id: sector.id,
      sector_name: sector.name,
      sector_color: sector.color,
      status: ROUTE_STATUS.ASSIGNED,
      initial_cash: Math.max(0, Number(initialCash) || 0),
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

    saveRouteLocal(route);
    enqueueSyncOperation({
      entityType: 'route',
      entityId: route.id,
      action: 'upsert',
      payload: route
    });
    return route;
  }

  export function startVendorRouteLocal(routeId, { pacaPeq = 0, pacaGra = 0, balde = 0 }) {
    const route = getRouteByIdLocal(routeId);
    if (!route) {
      throw new Error('No tienes una ruta asignada para iniciar.');
    }

    const qPeq = Math.max(0, Number(pacaPeq) || 0);
    const qGra = Math.max(0, Number(pacaGra) || 0);
    const qBalde = Math.max(0, Number(balde) || 0);

    if (qPeq + qGra + qBalde === 0) {
      throw new Error('Carga al menos 1 producto antes de iniciar la ruta.');
    }

    const products = getAllProductsLocal();
    const stockPeq = products.find((p) => p.code === 'paca_peq')?.stock_available || 0;
    const stockGra = products.find((p) => p.code === 'paca_gra')?.stock_available || 0;
    const stockBalde = products.find((p) => p.code === 'balde')?.stock_available || 0;

    if (qPeq > stockPeq || qGra > stockGra || qBalde > stockBalde) {
      throw new Error('La carga supera el inventario disponible en planta.');
    }

    const now = new Date().toISOString();
    if (route.status === ROUTE_STATUS.ASSIGNED) {
      adjustProductStockLocal('paca_peq', -qPeq);
      adjustProductStockLocal('paca_gra', -qGra);
      adjustProductStockLocal('balde', -qBalde);
    }

    const updated = {
      ...route,
      status: ROUTE_STATUS.IN_PROGRESS,
      initial_paca_peq: qPeq,
      initial_paca_gra: qGra,
      initial_balde: qBalde,
      remaining_paca_peq: qPeq,
      remaining_paca_gra: qGra,
      remaining_balde: qBalde,
      started_at: route.started_at || now,
      updated_at: now
    };

    saveRouteLocal(updated);
    enqueueSyncOperation({
      entityType: 'route',
      entityId: updated.id,
      action: 'upsert',
      payload: updated
    });
    return updated;
  }

  export function finishVendorRouteLocal(routeId) {
    const route = getRouteByIdLocal(routeId);
    if (!route) throw new Error('Ruta no encontrada.');
    if (route.status === ROUTE_STATUS.FINISHED) return route;

    const now = new Date().toISOString();
    if (route.remaining_paca_peq > 0) adjustProductStockLocal('paca_peq', route.remaining_paca_peq);
    if (route.remaining_paca_gra > 0) adjustProductStockLocal('paca_gra', route.remaining_paca_gra);
    if (route.remaining_balde > 0) adjustProductStockLocal('balde', route.remaining_balde);

    const updated = {
      ...route,
      status: ROUTE_STATUS.FINISHED,
      finished_at: now,
      updated_at: now
    };

    saveRouteLocal(updated);
    enqueueSyncOperation({
      entityType: 'route',
      entityId: updated.id,
      action: 'upsert',
      payload: updated
    });
    return updated;
  }
