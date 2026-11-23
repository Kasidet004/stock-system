import argon2 from 'argon2';

/** Hashes a password with Argon2id before it is persisted. */
export async function hashPassword(password: string): Promise<string> {
  if (password.length < 12 || password.length > 1024) {
    throw new Error('Password must contain between 12 and 1024 characters.');
  }
  return argon2.hash(password, { type: argon2.argon2id });
}

/** Verifies a password without exposing malformed hash errors to callers. */
export async function verifyPassword(hash: string, password: string): Promise<boolean> {
  if (!hash || !password || !hash.startsWith('$argon2id$')) return false;
  try {
    return await argon2.verify(hash, password);
  } catch {
    return false;
  }
}
