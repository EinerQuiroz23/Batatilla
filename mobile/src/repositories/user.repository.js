import { getNativeDb, isWebFallback, readWebState, writeWebState } from '../database/sqlite';

export function getAllUsersLocal() {
  if (isWebFallback()) {
    return readWebState().users;
  }
  return getNativeDb().getAllSync('SELECT * FROM users ORDER BY full_name ASC');
}

export function findUserByUsernameLocal(username) {
  const clean = String(username || '').trim().toLowerCase();
  if (isWebFallback()) {
    return readWebState().users.find((u) => u.username.toLowerCase() === clean) || null;
  }
  return getNativeDb().getFirstSync('SELECT * FROM users WHERE LOWER(username) = ?', [clean]);
}

export function upsertUserLocal(user) {
  const now = new Date().toISOString();
  if (isWebFallback()) {
    const state = readWebState();
    const idx = state.users.findIndex((u) => u.id === user.id || u.username === user.username);
    if (idx >= 0) {
      state.users[idx] = { ...state.users[idx], ...user, updated_at: now };
    } else {
      state.users.push({ ...user, updated_at: now });
    }
    writeWebState(state);
    return;
  }

  getNativeDb().runSync(
    `INSERT OR REPLACE INTO users (id, username, full_name, local_pass_hash, role, active, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      user.id,
      user.username,
      user.full_name,
      user.local_pass_hash || '',
      user.role,
      user.active ?? 1,
      user.updated_at || now
    ]
  );
}
