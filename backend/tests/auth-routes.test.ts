import assert from 'node:assert/strict';
import { test } from 'node:test';
import Fastify from 'fastify';
import { registerAuthRoutes } from '../src/auth/routes.js';
import type { AuthRepository, LoginCandidate, SessionPrincipal } from '../src/auth/repository.js';

function createRepository(): AuthRepository {
  const candidate: LoginCandidate = {
    userId: 'user-1',
    name: 'Fake Staff',
    email: 'staff@example.com',
    departmentId: 'dept-1',
    active: true,
    passwordHash: '$argon2id$test-hash',
  };
  const principal: SessionPrincipal = {
    userId: candidate.userId,
    name: candidate.name,
    email: candidate.email,
    departmentId: candidate.departmentId,
    roles: ['staff'],
    permissions: ['inventory.read'],
  };
  return {
    isLoginLocked: async () => false,
    recordFailedLogin: async () => undefined,
    clearLoginFailures: async () => undefined,
    findLoginCandidate: async () => candidate,
    recordLogin: async () => undefined,
    createSession: async () => undefined,
    findActiveSession: async () => principal,
    rotateRefreshSession: async () => principal,
    revokeSession: async () => undefined,
    revokeSessionByRefreshHash: async () => undefined,
    loadPrincipal: async () => principal,
  };
}

test('login sets opaque httpOnly access and refresh cookies, never returns tokens', async () => {
  const app = Fastify();
  await registerAuthRoutes(app, {
    repository: createRepository(),
    allowedEmailDomains: ['example.com'],
    lockoutPepper: 'test-pepper',
    verifyPassword: async () => true,
    secureCookies: true,
  });
  const response = await app.inject({
    method: 'POST',
    url: '/auth/login',
    payload: { email: ' STAFF@EXAMPLE.COM ', password: 'A-long-password!' },
  });
  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.json().user.roles, ['staff']);
  assert.equal(JSON.stringify(response.json()).includes('token'), false);
  const cookies = response.headers['set-cookie'];
  assert.ok(cookies);
  assert.match(String(cookies), /stock_access=.*HttpOnly.*Secure.*SameSite=Strict/i);
  assert.match(String(cookies), /stock_refresh=.*HttpOnly.*Secure.*SameSite=Strict/i);
  await app.close();
});

test('empty allowlist fails closed with generic unauthorized response', async () => {
  const app = Fastify();
  await registerAuthRoutes(app, {
    repository: createRepository(),
    allowedEmailDomains: [],
    lockoutPepper: 'test-pepper',
    verifyPassword: async () => true,
    secureCookies: false,
  });
  const response = await app.inject({
    method: 'POST',
    url: '/auth/login',
    payload: { email: 'staff@example.com', password: 'A-long-password!' },
  });
  assert.equal(response.statusCode, 401);
  assert.equal(response.json().message, 'อีเมลหรือรหัสผ่านไม่ถูกต้อง');
  await app.close();
});

test('missing session cookie cannot read current user', async () => {
  const app = Fastify();
  await registerAuthRoutes(app, {
    repository: createRepository(),
    allowedEmailDomains: ['example.com'],
    lockoutPepper: 'test-pepper',
    verifyPassword: async () => true,
    secureCookies: false,
  });
  const response = await app.inject({ method: 'GET', url: '/auth/me' });
  assert.equal(response.statusCode, 401);
  await app.close();
});

test('locked login identifier receives the same generic failure response', async () => {
  const repository = createRepository();
  repository.isLoginLocked = async () => true;
  const app = Fastify();
  await registerAuthRoutes(app, {
    repository,
    allowedEmailDomains: ['example.com'],
    lockoutPepper: 'test-pepper',
    verifyPassword: async () => true,
    secureCookies: false,
  });
  const response = await app.inject({
    method: 'POST',
    url: '/auth/login',
    payload: { email: 'staff@example.com', password: 'A-long-password!' },
  });
  assert.equal(response.statusCode, 401);
  assert.equal(response.json().message, 'อีเมลหรือรหัสผ่านไม่ถูกต้อง');
  await app.close();
});

test('login with username without @ succeeds and bypasses email domain check', async () => {
  const repository = createRepository();
  const app = Fastify();
  await registerAuthRoutes(app, {
    repository,
    allowedEmailDomains: ['example.com'], // domain allowlist only applies to emails with @
    lockoutPepper: 'test-pepper',
    verifyPassword: async () => true,
    secureCookies: false,
  });
  const response = await app.inject({
    method: 'POST',
    url: '/auth/login',
    payload: { email: 'Meow', password: 'A-long-password!' },
  });
  assert.equal(response.statusCode, 200);
  assert.equal(response.json().user.name, 'Fake Staff');
  await app.close();
});

test('login accepts username field in body', async () => {
  const repository = createRepository();
  const app = Fastify();
  await registerAuthRoutes(app, {
    repository,
    allowedEmailDomains: ['example.com'],
    lockoutPepper: 'test-pepper',
    verifyPassword: async () => true,
    secureCookies: false,
  });
  const response = await app.inject({
    method: 'POST',
    url: '/auth/login',
    payload: { username: 'Bom V.2', password: 'A-long-password!' },
  });
  assert.equal(response.statusCode, 200);
  assert.equal(response.json().user.name, 'Fake Staff');
  await app.close();
});
