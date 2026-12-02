import { loginWithCredentials } from '../service/auth.service.js';
import { sendSuccess } from '../utils/response.js';

export function login(req, res, next) {
  try {
    const result = loginWithCredentials(req.body);
    return sendSuccess(res, result, 'Inicio de sesión exitoso.');
  } catch (error) {
    return next(error);
  }
}

export function me(req, res) {
  return sendSuccess(res, { user: req.user }, 'Perfil de usuario autenticado.');
}
