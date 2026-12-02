import { listSales, registerSale } from '../service/sale.service.js';
import { sendSuccess } from '../utils/response.js';

export function getSales(req, res, next) {
  try {
    const rows = listSales({
      date: req.query.date,
      routeId: req.query.routeId,
      user: req.user
    });
    return sendSuccess(res, rows, 'Ventas registradas.');
  } catch (error) {
    return next(error);
  }
}

export function postSale(req, res, next) {
  try {
    const sale = registerSale(req.body, req.user);
    return sendSuccess(res, sale, 'Venta registrada y descontada de la ruta.', 201);
  } catch (error) {
    return next(error);
  }
}
