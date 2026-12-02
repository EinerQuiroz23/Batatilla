import { createUser, listUsers, modifyUser } from '../service/user.service.js';
import { sendSuccess } from '../utils/response.js';

export function getUsers(_req, res, next) {
  try {
    const users = listUsers();
    return sendSuccess(res, users, 'Lista de usuarios.');
  } catch (error) {
    return next(error);
  }
}

export function postUser(req, res, next) {
  try {
    const created = createUser(req.body);
    return sendSuccess(res, created, 'Usuario creado correctamente.', 201);
  } catch (error) {
    return next(error);
  }
}

export function patchUser(req, res, next) {
  try {
    const updated = modifyUser(req.params.id, req.body);
    return sendSuccess(res, updated, 'Usuario actualizado correctamente.');
  } catch (error) {
    return next(error);
  }
}
