import { BadRequestError } from '../utils/errors.js';

export function requireFields(fields) {
  return (req, _res, next) => {
    const missing = fields.filter((field) => {
      const val = req.body?.[field];
      return val === undefined || val === null || val === '';
    });

    if (missing.length > 0) {
      return next(
        new BadRequestError(`Faltan campos obligatorios: ${missing.join(', ')}`, { missing })
      );
    }
    return next();
  };
}
