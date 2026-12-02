import {
  getSessionValue,
  removeSessionValue,
  setSessionValue
} from '../database/sqlite';
import {
  findUserByUsernameLocal,
  getAllUsersLocal,
  upsertUserLocal
} from '../repositories/user.repository';
import { createLocalId, simpleLocalHash } from '../utils/format';
import { apiRequest } from './api.client';

export async function loginOfflineFirst(username, password) {
  const cleanUser = String(username || '').trim().toLowerCase();
  const cleanPass = String(password || '');

  if (!cleanUser || !cleanPass) {
    throw new Error('Ingresa usuario y contraseña.');
  }

  // 1. Intentar autenticación con servidor si hay red
  try {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: { username: cleanUser, password: cleanPass }
    });

    const { token, user } = res.data;
    upsertUserLocal({
      ...user,
      local_pass_hash: simpleLocalHash(cleanPass)
    });
    setSessionValue('auth_token', token);
    setSessionValue('current_user', JSON.stringify(user));

    return { user, mode: 'online' };
  } catch (err) {
    // Si fue rechazo explícito de credenciales cuando sí hubo servidor, no hacer fallback
    if (err.message && err.message.includes('incorrectos')) {
      throw err;
    }
  }

  // 2. Fallback 100% offline con SQLite local
  const localUser = findUserByUsernameLocal(cleanUser);
  if (!localUser || !localUser.active) {
    throw new Error('Usuario no encontrado en la base local (Modo Offline).');
  }

  if (localUser.local_pass_hash !== simpleLocalHash(cleanPass)) {
    throw new Error('Contraseña incorrecta.');
  }

  const sessionUser = {
    id: localUser.id,
    username: localUser.username,
    full_name: localUser.full_name,
    role: localUser.role,
    active: localUser.active
  };
  setSessionValue('current_user', JSON.stringify(sessionUser));
  return { user: sessionUser, mode: 'offline' };
}

export function getSavedSessionUser() {
  const raw = getSessionValue('current_user');
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function logoutSession() {
  removeSessionValue('current_user');
  removeSessionValue('auth_token');
}

export function listUsersOffline() {
  return getAllUsersLocal();
}

export async function createUserOfflineFirst({ username, fullName, password, role }) {
  const cleanUser = String(username || '').trim().toLowerCase();
  const cleanName = String(fullName || '').trim();
  if (!cleanUser || !cleanName || !password) {
    throw new Error('Todos los campos son obligatorios.');
  }

  const existing = findUserByUsernameLocal(cleanUser);
  if (existing) {
    throw new Error(`El usuario "${cleanUser}" ya existe.`);
  }

  const newUser = {
    id: createLocalId('usr'),
    username: cleanUser,
    full_name: cleanName,
    local_pass_hash: simpleLocalHash(password),
    role,
    active: 1,
    updated_at: new Date().toISOString()
  };

  try {
    const res = await apiRequest('/users', {
      method: 'POST',
      body: { username: cleanUser, fullName: cleanName, password, role }
    });
    const remoteUser = { ...res.data, local_pass_hash: simpleLocalHash(password) };
    upsertUserLocal(remoteUser);
    return remoteUser;
  } catch {
    upsertUserLocal(newUser);
    return newUser;
  }
}

export function toggleUserActiveLocal(user) {
  const updated = { ...user, active: user.active ? 0 : 1 };
  upsertUserLocal(updated);
  return updated;
}
