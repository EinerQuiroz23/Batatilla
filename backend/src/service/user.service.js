import crypto from 'node:crypto';
import {
  findAllUsers,
  findUserById,
  findUserByUsername,
  insertUser,
  updateUser
} from '../repository/user.repository.js';
import { hashPassword } from '../utils/crypto.js';
import { BadRequestError, ConflictError, NotFoundError } from '../utils/errors.js';

const VALID_ROLES = ['admin', 'vendedor', 'productor'];

export function listUsers() {
  return findAllUsers();
}

export function createUser({ username, fullName, password, role }) {
  const cleanUsername = String(username).trim().toLowerCase();
  if (!VALID_ROLES.includes(role)) {
    throw new BadRequestError(`Rol inválido. Use: ${VALID_ROLES.join(', ')}`);
  }

  const existing = findUserByUsername(cleanUsername);
  if (existing) {
    throw new ConflictError(`El usuario "${cleanUsername}" ya existe.`);
  }

  const now = new Date().toISOString();
  return insertUser({
    id: `usr-${crypto.randomUUID().slice(0, 8)}`,
    username: cleanUsername,
    fullName: String(fullName).trim(),
    passwordHash: hashPassword(String(password)),
    role,
    active: 1,
    now
  });
}

export function modifyUser(id, { fullName, role, active, password }) {
  const current = findUserById(id);
  if (!current) {
    throw new NotFoundError('Usuario no encontrado.');
  }

  if (role && !VALID_ROLES.includes(role)) {
    throw new BadRequestError(`Rol inválido. Use: ${VALID_ROLES.join(', ')}`);
  }

  const now = new Date().toISOString();
  return updateUser(id, {
    fullName: fullName ? String(fullName).trim() : undefined,
    role,
    active,
    passwordHash: password ? hashPassword(String(password)) : undefined,
    now
  });
}
