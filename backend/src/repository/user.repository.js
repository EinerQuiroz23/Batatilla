import { getDatabase } from '../config/database.js';

export function findAllUsers() {
  const db = getDatabase();
  return db
    .prepare(
      'SELECT id, username, full_name, role, active, created_at, updated_at FROM users ORDER BY created_at DESC'
    )
    .all();
}

export function findUserById(id) {
  const db = getDatabase();
  return db
    .prepare('SELECT id, username, full_name, role, active, created_at, updated_at FROM users WHERE id = ?')
    .get(id);
}

export function findUserByUsername(username) {
  const db = getDatabase();
  return db
    .prepare('SELECT * FROM users WHERE LOWER(username) = LOWER(?)')
    .get(username);
}

export function insertUser({ id, username, fullName, passwordHash, role, active = 1, now }) {
  const db = getDatabase();
  db.prepare(`
    INSERT INTO users (id, username, full_name, password_hash, role, active, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, username, fullName, passwordHash, role, active ? 1 : 0, now, now);
  return findUserById(id);
}

export function updateUser(id, { fullName, role, active, passwordHash, now }) {
  const db = getDatabase();
  const current = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  if (!current) return null;

  db.prepare(`
    UPDATE users
    SET full_name = ?, role = ?, active = ?, password_hash = ?, updated_at = ?
    WHERE id = ?
  `).run(
    fullName ?? current.full_name,
    role ?? current.role,
    active !== undefined ? (active ? 1 : 0) : current.active,
    passwordHash ?? current.password_hash,
    now,
    id
  );
  return findUserById(id);
}
