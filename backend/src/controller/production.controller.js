import { listProductions, registerProduction } from '../service/production.service.js';
import { sendSuccess } from '../utils/response.js';

export function getProductions(req, res, next) {
  try {
    const rows = listProductions({ date: req.query.date, user: req.user });
    return sendSuccess(res, rows, 'Registros de producción.');
  } catch (error) {
    return next(error);
  }
}

export function postProduction(req, res, next) {
  try {
    const created = registerProduction({
      id: req.body.id,
      producerId: req.user.id,
      pacaPeq: req.body.pacaPeq,
      pacaGra: req.body.pacaGra,
      shiftNote: req.body.shiftNote,
      recordedAt: req.body.recordedAt
    });
    return sendSuccess(res, created, 'Producción registrada y sumada al inventario.', 201);
  } catch (error) {
    return next(error);
  }
}
