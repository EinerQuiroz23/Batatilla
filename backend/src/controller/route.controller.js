import {
  assignRoute,
  completeVendorRoute,
  getRoutes,
  startVendorRoute
} from '../service/route.service.js';
import { sendSuccess } from '../utils/response.js';

export function listRoutes(req, res, next) {
  try {
    const routes = getRoutes({ date: req.query.date, user: req.user });
    return sendSuccess(res, routes, 'Rutas consultadas correctamente.');
  } catch (error) {
    return next(error);
  }
}

export function postRoute(req, res, next) {
  try {
    const route = assignRoute({
      routeDate: req.body.routeDate,
      vendorId: req.body.vendorId,
      sectorId: req.body.sectorId,
      assignedBy: req.user.id,
      initialCash: req.body.initialCash
    });
    return sendSuccess(res, route, 'Ruta asignada sin cruce de sectores.', 201);
  } catch (error) {
    return next(error);
  }
}

export function postStartRoute(req, res, next) {
  try {
    const route = startVendorRoute(req.params.id, req.body, req.user);
    return sendSuccess(res, route, 'Carga inicial registrada e inicio de ruta confirmado.');
  } catch (error) {
    return next(error);
  }
}

export function postFinishRoute(req, res, next) {
  try {
    const route = completeVendorRoute(req.params.id, req.user);
    return sendSuccess(res, route, 'Ruta finalizada y stock sobrante devuelto a planta.');
  } catch (error) {
    return next(error);
  }
}
