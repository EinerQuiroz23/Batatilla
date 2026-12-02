import { AppError } from '../utils/errors.js';

export function notFoundHandler(req, res) {
  res.status(404).json({
    ok: false,
    code: 'ROUTE_NOT_FOUND',
    message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`
  });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      ok: false,
      code: err.code,
      message: err.message,
      ...(err.details ? { details: err.details } : {})
    });
  }

  console.error('[ERROR NO CONTROLADO]', err);
  return res.status(500).json({
    ok: false,
    code: 'INTERNAL_ERROR',
    message: 'Error interno del servidor en AGUA BATATILLA.'
  });
}
