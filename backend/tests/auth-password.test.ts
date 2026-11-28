import assert from 'node:assert/strict';
import { test } from 'node:test';
import bcrypt from 'bcryptjs';
import { hashPassword, verifyPassword } from '../src/auth/password.js';

test('stores passwords as Argon2id hashes and verifies matching values', async () => {
  const hash = await hashPassword('Correct-Horse-123!');
  assert.match(hash, /^\$argon2id\$/);
  assert.equal(await verifyPassword(hash, 'Correct-Horse-123!'), true);
  assert.equal(await verifyPassword(hash, 'incorrect'), false);
});

test('does not authenticate malformed password hashes', async () => {
  assert.equal(await verifyPassword('not-a-hash', 'anything'), false);
});

test('verifies bcrypt password hashes ($2a$, $2b$)', async () => {
  const bcryptHash = await bcrypt.hash('secret123', 10);
  assert.equal(await verifyPassword(bcryptHash, 'secret123'), true);
  assert.equal(await verifyPassword(bcryptHash, 'wrong-password'), false);
});
