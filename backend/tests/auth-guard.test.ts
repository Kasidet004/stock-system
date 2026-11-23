import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import cookie from '@fastify/cookie';
import Fastify from 'fastify';
import { createPermissionGuard } from '../src/auth/guard.js';
import type { SessionPrincipal } from '../src/auth/repository.js';

const principal: SessionPrincipal = {
  userId: 'user-1',
  name: 'Test User',
  email: 'user@example.invalid',
  departmentId: 'dept-1',
  roles: ['viewer'],
  permissions: ['inventory.read'],
};

const accessToken = 'opaque-test-token';
const accessTokenHash = createHash('sha256').update(accessToken).digest('hex');

function createGuardApp(permissions = principal.permissions) {
  let sessionLookups = 0;
  const app = Fastify();
  const repository = {
    findActiveSession: async (tokenHash: string) => {
      sessionLookups += 1;
      return tokenHash === accessTokenHash ? { ...principal, permissions: [...permissions] } : null;
    },
  };

  app.register(cookie);
  app.get('/protected', { preHandler: createPermissionGuard(repository, 'inventory.read') }, async (request) => ({
    userId: request.authPrincipal?.userId,
  }));
  return { app, getSessionLookups: () => sessionLookups };
}

test('auth guard rejects a request without an access cookie before the handler', async () => {
  const { app, getSessionLookups } = createGuardApp();
  const response = await app.inject({ method: 'GET', url: '/protected' });
  assert.equal(response.statusCode, 401);
  assert.equal(getSessionLookups(), 0);
  await app.close();
});

test('auth guard rejects an invalid session cookie', async () => {
  const { app, getSessionLookups } = createGuardApp();
  const response = await app.inject({ method: 'GET', url: '/protected', cookies: { stock_access: 'invalid' } });
  assert.equal(response.statusCode, 401);
  assert.equal(getSessionLookups(), 1);
  await app.close();
});

test('auth guard rejects a principal without the required permission', async () => {
  const { app } = createGuardApp([]);
  const response = await app.inject({ method: 'GET', url: '/protected', cookies: { stock_access: accessToken } });
  assert.equal(response.statusCode, 403);
  await app.close();
});

test('auth guard attaches an active principal with the required permission', async () => {
  const { app } = createGuardApp();
  const response = await app.inject({ method: 'GET', url: '/protected', cookies: { stock_access: accessToken } });
  assert.equal(response.statusCode, 200);
  assert.deepEqual(response.json(), { userId: 'user-1' });
  await app.close();
});
