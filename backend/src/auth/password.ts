import argon2 from 'argon2';
import bcrypt from 'bcryptjs';

/** Hashes a password with Argon2id before it is persisted. */
export async function hashPassword(password: string): Promise<string> {
  if (password.length < 8 || password.length > 1024) {
    throw new Error('Password must contain between 8 and 1024 characters.');
  }
  return argon2.hash(password, { type: argon2.argon2id });
}

/** Verifies a password against Argon2id or Bcrypt ($2a$, $2b$, $2y$) hashes. */
export async function verifyPassword(hash: string, password: string): Promise<boolean> {
  if (!hash || !password) return false;
  try {
    if (hash.startsWith('$argon2id$')) {
      return await argon2.verify(hash, password);
    }
    if (hash.startsWith('$2a$') || hash.startsWith('$2b$') || hash.startsWith('$2y$')) {
      return await bcrypt.compare(password, hash);
    }
    return false;
  } catch {
    return false;
  }
}
