import { getDashboardReport } from '../service/report.service.js';
import { sendSuccess } from '../utils/response.js';

export function getDashboard(req, res, next) {
  try {
    const report = getDashboardReport(req.query.date);
    return sendSuccess(res, report, 'Resumen general de AGUA BATATILLA.');
  } catch (error) {
    return next(error);
  }
}
