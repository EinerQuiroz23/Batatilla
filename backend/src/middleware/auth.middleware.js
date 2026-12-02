import { verifyToken } from '../utils/crypto.js';
import { UnauthorizedError } from '../utils/errors.js';
import { findUserById } from '../repository/user.repository.js';

export function authenticate(req, _res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Token de autenticación requerido.'));
  }

  const token = authHeader.slice(7).trim();
  const decoded = verifyToken(token);
  if (!decoded || !decoded.sub) {
    return next(new UnauthorizedError('Token inválido o expirado.'));
  }

  const user = findUserById(decoded.sub);
  if (!user || !user.active) {
    return next(new UnauthorizedError('Usuario inactivo o no encontrado.'));
  }

  req.user = {
    id: user.id,
    username: user.username,
    fullName: user.full_name,
    role: user.role
  };
  return next();
}
