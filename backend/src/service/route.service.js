import crypto from 'node:crypto';
import {
  findRouteByDateAndSector,
  findRouteById,
  findRoutes,
  finishRoute,
  insertRoute,
  updateRouteStart
} from '../repository/route.repository.js';
import { findProductByCode, incrementProductStock } from '../repository/product.repository.js';
import { findSectorById } from '../repository/sector.repository.js';
import { findUserById } from '../repository/user.repository.js';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError
} from '../utils/errors.js';

export function getRoutes({ date, user }) {
  if (user.role === 'vendedor') {
    return findRoutes({ routeDate: date, vendorId: user.id });
  }
  return findRoutes({ routeDate: date });
}

export function assignRoute({ routeDate, vendorId, sectorId, assignedBy, initialCash = 50000 }) {
  const targetDate = routeDate || new Date().toISOString().slice(0, 10);

  const vendor = findUserById(vendorId);
  if (!vendor || vendor.role !== 'vendedor') {
    throw new BadRequestError('El usuario seleccionado no es un vendedor válido.');
  }

  const sector = findSectorById(sectorId);
  if (!sector) {
    throw new NotFoundError('El sector seleccionado no existe en Acandí.');
  }

  const existingSectorRoute = findRouteByDateAndSector(targetDate, sectorId);
  if (existingSectorRoute) {
    throw new ConflictError(
      `El sector "${sector.name}" ya está asignado a ${existingSectorRoute.vendor_name} para el ${targetDate}.`
    );
  }

  return insertRoute({
    id: `rte-${crypto.randomUUID().slice(0, 8)}`,
    routeDate: targetDate,
    vendorId,
    sectorId,
    assignedBy,
    initialCash: Math.max(0, Number(initialCash) || 0),
    now: new Date().toISOString()
  });
}

export function startVendorRoute(routeId, { pacaPeq = 0, pacaGra = 0, balde = 0 }, user) {
  const route = findRouteById(routeId);
  if (!route) {
    throw new NotFoundError('Ruta no encontrada.');
  }

  if (user.role === 'vendedor' && route.vendor_id !== user.id) {
    throw new ForbiddenError('No puedes iniciar la ruta de otro vendedor.');
  }

  if (route.status === 'finalizada') {
    throw new ConflictError('Esta ruta ya fue finalizada.');
  }

  const qtyPeq = Math.max(0, Number(pacaPeq) || 0);
  const qtyGra = Math.max(0, Number(pacaGra) || 0);
  const qtyBalde = Math.max(0, Number(balde) || 0);

  if (qtyPeq + qtyGra + qtyBalde === 0) {
    throw new BadRequestError('Debes cargar al menos un producto antes de iniciar la ruta.');
  }

  const stockPeq = findProductByCode('paca_peq')?.stock_available || 0;
  const stockGra = findProductByCode('paca_gra')?.stock_available || 0;
  const stockBalde = findProductByCode('balde')?.stock_available || 0;

  if (qtyPeq > stockPeq || qtyGra > stockGra || qtyBalde > stockBalde) {
    throw new BadRequestError('Stock insuficiente en planta para cargar esa cantidad.');
  }

  const now = new Date().toISOString();
  if (route.status === 'asignada') {
    incrementProductStock('paca_peq', -qtyPeq, now);
    incrementProductStock('paca_gra', -qtyGra, now);
    incrementProductStock('balde', -qtyBalde, now);
  }

  return updateRouteStart(routeId, {
    pacaPeq: qtyPeq,
    pacaGra: qtyGra,
    balde: qtyBalde,
    now
  });
}

export function completeVendorRoute(routeId, user) {
  const route = findRouteById(routeId);
  if (!route) {
    throw new NotFoundError('Ruta no encontrada.');
  }

  if (user.role === 'vendedor' && route.vendor_id !== user.id) {
    throw new ForbiddenError('No puedes finalizar la ruta de otro vendedor.');
  }

  if (route.status === 'finalizada') {
    return route;
  }

  const now = new Date().toISOString();
  // Devolver lo sobrante al stock de planta al cerrar ruta
  if (route.remaining_paca_peq > 0) incrementProductStock('paca_peq', route.remaining_paca_peq, now);
  if (route.remaining_paca_gra > 0) incrementProductStock('paca_gra', route.remaining_paca_gra, now);
  if (route.remaining_balde > 0) incrementProductStock('balde', route.remaining_balde, now);

  return finishRoute(routeId, now);
}
