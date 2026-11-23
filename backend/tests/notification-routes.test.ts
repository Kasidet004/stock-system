import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import cookie from '@fastify/cookie';
import Fastify from 'fastify';
import type { SessionPrincipal } from '../src/auth/repository.js';
import { registerNotificationRoutes } from '../src/api/notifications.js';
import type { AppNotification, PostgresNotificationRepository } from '../src/repositories/notification-repository.js';

const accessToken = 'notif-test-token';
const accessTokenHash = createHash('sha256').update(accessToken).digest('hex');
const principal: SessionPrincipal = {
  userId: '11111111-1111-1111-1111-111111111111',
  name: 'Test Notif User',
  email: 'notif@cirrusmarine.com',
  departmentId: '22222222-2222-2222-2222-222222222222',
  roles: ['staff'],
  permissions: ['inventory.read'],
};

const fakeNotification: AppNotification = {
  id: '123e4567-e89b-42d3-a456-426614174099',
  userId: principal.userId,
  moduleId: null,
  title: 'พัสดุใกล้หมดสต็อก',
  message: 'Bearing BRG-001 เหลือ 2 ชิ้น ต่ำกว่า Reorder Point',
  type: 'warning',
  isRead: false,
  link: '/alerts',
  createdAt: new Date().toISOString(),
};

async function createApp() {
  const app = Fastify();
  await app.register(cookie);

  const authRepository = {
    findActiveSession: async (hash: string) => {
      if (hash === accessTokenHash) {
        return principal;
      }
      return null;
    },
  };

  const fakeNotificationRepo = {
    async syncLowAndOutOfStockNotifications() {
      return 0;
    },
    async getUserNotifications(userId: string, limit: number) {
      assert.equal(userId, principal.userId);
      assert.ok(limit > 0);
      return [fakeNotification];
    },
    async getUnreadCount(userId: string) {
      assert.equal(userId, principal.userId);
      return 1;
    },
    async markAsRead(id: string, userId: string) {
      assert.equal(id, fakeNotification.id);
      assert.equal(userId, principal.userId);
      return true;
    },
    async markAllAsRead(userId: string) {
      assert.equal(userId, principal.userId);
      return 1;
    },
  } as unknown as PostgresNotificationRepository;

  await registerNotificationRoutes(app, {
    authRepository,
    notificationRepository: fakeNotificationRepo,
  });

  return app;
}

test('GET /api/notifications requires authentication', async () => {
  const app = await createApp();
  const response = await app.inject({
    method: 'GET',
    url: '/api/notifications',
  });
  assert.equal(response.statusCode, 401);
});

test('GET /api/notifications returns user notifications and unread count', async () => {
  const app = await createApp();
  const response = await app.inject({
    method: 'GET',
    url: '/api/notifications?limit=10',
    headers: {
      cookie: `stock_access=${accessToken}`,
    },
  });

  assert.equal(response.statusCode, 200);
  const data = response.json();
  assert.equal(data.unreadCount, 1);
  assert.equal(data.notifications.length, 1);
  assert.equal(data.notifications[0].title, fakeNotification.title);
  assert.equal(data.notifications[0].type, 'warning');
});

test('GET /api/notifications/unread-count returns unread count for badge polling', async () => {
  const app = await createApp();
  const response = await app.inject({
    method: 'GET',
    url: '/api/notifications/unread-count',
    headers: {
      cookie: `stock_access=${accessToken}`,
    },
  });

  assert.equal(response.statusCode, 200);
  const data = response.json();
  assert.equal(data.unreadCount, 1);
});

test('PATCH /api/notifications/:id/read marks notification as read', async () => {
  const app = await createApp();
  const response = await app.inject({
    method: 'PATCH',
    url: `/api/notifications/${fakeNotification.id}/read`,
    headers: {
      cookie: `stock_access=${accessToken}`,
    },
  });

  assert.equal(response.statusCode, 200);
  const data = response.json();
  assert.equal(data.success, true);
});

test('POST /api/notifications/read-all marks all notifications as read', async () => {
  const app = await createApp();
  const response = await app.inject({
    method: 'POST',
    url: '/api/notifications/read-all',
    headers: {
      cookie: `stock_access=${accessToken}`,
    },
  });

  assert.equal(response.statusCode, 200);
  const data = response.json();
  assert.equal(data.success, true);
  assert.equal(data.count, 1);
});
