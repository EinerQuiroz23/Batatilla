import { listSectors } from '../service/sector.service.js';
import { sendSuccess } from '../utils/response.js';

export function getSectors(_req, res, next) {
  try {
    const sectors = listSectors();
    return sendSuccess(res, sectors, 'Sectores de Acandí.');
  } catch (error) {
    return next(error);
  }
}
