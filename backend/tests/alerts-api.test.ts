import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import cookie from '@fastify/cookie';
import Fastify from 'fastify';
import type { SessionPrincipal } from '../src/auth/repository.js';
import { registerAlertRoutes } from '../src/api/alerts.js';
import type { IAlertRepository, AlertHistoryItem } from '../src/repositories/alert-repository.js';
import { LowStockAlertService } from '../src/services/low-stock-alert-service.js';
import { EmailSender } from '../src/notifications/emailSender.js';

const accessToken = 'alert-route-test-token';
const accessTokenHash = createHash('sha256').update(accessToken).digest('hex');

const viewerPrincipal: SessionPrincipal = {
  userId: 'user-viewer',
  name: 'Viewer User',
  email: 'viewer@company.local',
  departmentId: 'dept-1',
  roles: ['viewer'],
  permissions: ['inventory.read'],
};

const adminPrincipal: SessionPrincipal = {
  userId: 'user-admin',
  name: 'Admin User',
  email: 'admin@company.local',
  departmentId: 'dept-1',
  roles: ['admin'],
  permissions: ['inventory.read', 'inventory.approve'],
};

const mockHistoryItem: AlertHistoryItem = {
  id: 'log-1',
  eventId: 'event-1',
  itemId: 'item-1',
  partNo: 'SKU-001',
  partName: 'สินค้าทดสอบ',
  warehouseId: 'wh-1',
  warehouseName: 'คลังหลัก',
  recipientUserId: 'user-viewer',
  recipientName: 'Viewer User',
  recipientEmail: 'viewer@company.local',
  quantityOnHand: '2.000',
  reorderPoint: '10.000',
  deliveryStatus: 'sent',
  attemptCount: 1,
  detectedAt: '2026-11-19T08:00:00Z',
  sentAt: '2026-11-19T08:00:05Z',
  lastError: null,
};

async function buildTestApp(currentPrincipal: SessionPrincipal | null) {
  const app = Fastify();
  await app.register(cookie);

  const mockAuthRepo = {
    findActiveSession: async (hash: string) => {
      if (hash === accessTokenHash) return currentPrincipal;
      return null;
    },
  };

  const mockAlertRepo: IAlertRepository = {
    findLowStockCandidates: async () => [],
    isEmailNotificationEnabled: async () => true,
    getLastSentAlertTime: async () => null,
    createAlertLog: async () => 'log-1',
    updateAlertLogDelivery: async () => {},
    getAlertHistory: async () => [mockHistoryItem],
  };

  const alertService = new LowStockAlertService(mockAlertRepo, new EmailSender());

  await registerAlertRoutes(app, {
    authRepository: mockAuthRepo,
    alertRepository: mockAlertRepo,
    alertService,
  });

  return app;
}

test('GET /api/alerts/history requires an active session', async () => {
  const app = await buildTestApp(null);
  const response = await app.inject({
    method: 'GET',
    url: '/api/alerts/history',
  });
  assert.equal(response.statusCode, 401);
});

test('GET /api/alerts/history succeeds with inventory.read permission', async () => {
  const app = await buildTestApp(viewerPrincipal);
  const response = await app.inject({
    method: 'GET',
    url: '/api/alerts/history',
    cookies: { stock_access: accessToken },
  });
  assert.equal(response.statusCode, 200);
  const body = response.json();
  assert.equal(body.items.length, 1);
  assert.equal(body.items[0].partNo, 'SKU-001');
});

test('POST /api/alerts/check requires inventory.approve permission (viewer receives 403)', async () => {
  const app = await buildTestApp(viewerPrincipal);
  const response = await app.inject({
    method: 'POST',
    url: '/api/alerts/check',
    cookies: { stock_access: accessToken },
    payload: { force: true },
  });
  assert.equal(response.statusCode, 403);
});

test('POST /api/alerts/check succeeds for admin with inventory.approve permission', async () => {
  const app = await buildTestApp(adminPrincipal);
  const response = await app.inject({
    method: 'POST',
    url: '/api/alerts/check',
    cookies: { stock_access: accessToken },
    payload: { force: false },
  });
  assert.equal(response.statusCode, 200);
  const body = response.json();
  assert.ok(body.result);
  assert.equal(body.result.totalLowStockItems, 0);
});
