import { findUserByUsername } from '../repository/user.repository.js';
import { signToken, verifyPassword } from '../utils/crypto.js';
import { UnauthorizedError } from '../utils/errors.js';

export function loginWithCredentials({ username, password }) {
  const user = findUserByUsername(String(username).trim());
  if (!user || !user.active) {
    throw new UnauthorizedError('Usuario o contraseña incorrectos.');
  }

  const valid = verifyPassword(String(password), user.password_hash);
  if (!valid) {
    throw new UnauthorizedError('Usuario o contraseña incorrectos.');
  }

  const token = signToken({
    sub: user.id,
    username: user.username,
    role: user.role
  });

  return {
    token,
    user: {
      id: user.id,
      username: user.username,
      full_name: user.full_name,
      role: user.role,
      active: user.active
    }
  };
}
