import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import cookie from '@fastify/cookie';
import Fastify from 'fastify';
import type { SessionPrincipal } from '../src/auth/repository.js';
import { registerStockRoutes } from '../src/api/stock.js';
import type { ProductStockDetail, ProductSummary } from '../src/repositories/stock-repository.js';
import type { StockAdjustmentDetail, StockAdjustmentResult } from '../src/repositories/stock-adjustment-repository.js';

const accessToken = 'stock-route-test-token';
const accessTokenHash = createHash('sha256').update(accessToken).digest('hex');
const principal: SessionPrincipal = {
  userId: 'user-1',
  name: 'Test User',
  email: 'user@example.invalid',
  departmentId: 'dept-1',
  roles: ['viewer'],
  permissions: ['inventory.read'],
};
const product: ProductSummary = {
  id: '123e4567-e89b-42d3-a456-426614174000',
  partName: 'Fake bearing',
  partNo: 'BRG-001',
  barcode: null,
  itemType: 'part',
  categoryName: 'Bearing',
  brandName: 'Fake brand',
  equivalentGroupId: null,
  unitAbbreviation: 'ea',
  trackingType: 'none',
  reorderPoint: '5.000',
  quantityOnHand: '12.000',
  quantityReserved: '2.000',
  quantityAvailable: '10.000',
};
const stock: ProductStockDetail = {
  itemId: product.id,
  quantityOnHand: '12.000',
  quantityReserved: '2.000',
  quantityAvailable: '10.000',
  warehouses: [],
};

const adjustment: StockAdjustmentResult = {
  id: '123e4567-e89b-42d3-a456-426614174002',
  adjustmentNo: 'ADJ-TEST',
  status: 'draft',
};
const adjustmentDetail: StockAdjustmentDetail = {
  ...adjustment,
  reason: 'นับสต็อก',
  adjustedBy: 'user-1',
  createdAt: '2026-11-19T00:00:00.000Z',
  lines: [],
};

async function createApp(permissions: string[] = ['inventory.read'], roles = ['viewer']) {
  const app = Fastify();
  await app.register(cookie);
  let searchCount = 0;
  const authRepository = {
    findActiveSession: async (tokenHash: string) => tokenHash === accessTokenHash
      ? { ...principal, permissions, roles }
      : null,
  };
  let issueCount = 0;
  let receiveCount = 0;
  const stockService = {
    searchProducts: async () => {
      searchCount += 1;
      return [product];
    },
    getProductStock: async (itemId: string) => itemId === product.id ? stock : null,
    issueStock: async () => {
      issueCount += 1;
      return {
        movementId: '123e4567-e89b-42d3-a456-426614174090',
        itemId: product.id,
        partName: product.partName,
        warehouseId: '123e4567-e89b-42d3-a456-426614174003',
        issuedQuantity: '2',
        remainingStock: '8.000',
      };
    },
    receiveStock: async () => {
      receiveCount += 1;
      return {
        movementId: '123e4567-e89b-42d3-a456-426614174091',
        itemId: product.id,
        partName: product.partName,
        warehouseId: '123e4567-e89b-42d3-a456-426614174003',
        receivedQuantity: '5',
        newStock: '15.000',
      };
    },
  };
  let createCount = 0;
  let approveCount = 0;
  const adjustmentService = {
    createDraft: async () => { createCount += 1; return adjustment; },
    getAdjustment: async () => adjustmentDetail,
    updateDraftLine: async () => true,
    approveAdjustment: async () => { approveCount += 1; return true; },
  };
  await registerStockRoutes(app, { authRepository, stockService, adjustmentService });
  return {
    app,
    getSearchCount: () => searchCount,
    getCreateCount: () => createCount,
    getApproveCount: () => approveCount,
    getIssueCount: () => issueCount,
    getReceiveCount: () => receiveCount,
  };
}

test('product list requires an active session and read permission', async () => {
  const missingCookieApp = await createApp();
  const missingCookie = await missingCookieApp.app.inject({ method: 'GET', url: '/api/products' });
  assert.equal(missingCookie.statusCode, 401);
  assert.equal(missingCookieApp.getSearchCount(), 0);
  await missingCookieApp.app.close();

  const noPermissionApp = await createApp([]);
  const forbidden = await noPermissionApp.app.inject({
    method: 'GET', url: '/api/products', cookies: { stock_access: accessToken },
  });
  assert.equal(forbidden.statusCode, 403);
  await noPermissionApp.app.close();
});

test('product list returns safe product and stock fields without price or cost', async () => {
  const { app } = await createApp();
  const response = await app.inject({
    method: 'GET',
    url: '/api/products?q=BRG-001&limit=10',
    cookies: { stock_access: accessToken },
  });
  assert.equal(response.statusCode, 200);
  assert.equal(response.json().items[0].partNo, 'BRG-001');
  assert.equal(response.json().items[0].quantityAvailable, '10.000');
  assert.equal(JSON.stringify(response.json()).includes('unitCost'), false);
  assert.equal(JSON.stringify(response.json()).includes('unitSellPrice'), false);
  await app.close();
});

test('product stock detail validates IDs and returns not found for inactive or missing items', async () => {
  const { app } = await createApp();
  const invalidId = await app.inject({
    method: 'GET', url: '/api/products/not-a-uuid/stock', cookies: { stock_access: accessToken },
  });
  assert.equal(invalidId.statusCode, 400);

  const missing = await app.inject({
    method: 'GET', url: '/api/products/123e4567-e89b-42d3-a456-426614174001/stock',
    cookies: { stock_access: accessToken },
  });
  assert.equal(missing.statusCode, 404);
  await app.close();
});

test('stock adjustments enforce create and approve permissions before calling the service', async () => {
  const viewer = await createApp(['inventory.read'], ['viewer']);
  const deniedCreate = await viewer.app.inject({
    method: 'POST', url: '/api/stock/adjustments', cookies: { stock_access: accessToken },
    payload: { reason: 'นับสต็อก', lines: [] },
  });
  assert.equal(deniedCreate.statusCode, 403);
  assert.equal(viewer.getCreateCount(), 0);
  await viewer.app.close();

  const staff = await createApp(['inventory.read', 'inventory.create'], ['staff']);
  const deniedApprove = await staff.app.inject({
    method: 'POST', url: `/api/stock/adjustments/${adjustment.id}/approve`,
    cookies: { stock_access: accessToken },
  });
  assert.equal(deniedApprove.statusCode, 403);
  assert.equal(staff.getApproveCount(), 0);
  await staff.app.close();
});

test('staff can create a validated draft and admin can approve it', async () => {
  const staff = await createApp(['inventory.read', 'inventory.create'], ['staff']);
  const created = await staff.app.inject({
    method: 'POST', url: '/api/stock/adjustments', cookies: { stock_access: accessToken },
    payload: {
      reason: ' นับสต็อก ',
      lines: [{
        itemId: product.id,
        warehouseId: '123e4567-e89b-42d3-a456-426614174003',
        locationId: '123e4567-e89b-42d3-a456-426614174004',
        quantityAfter: '10.250',
      }],
    },
  });
  assert.equal(created.statusCode, 201);
  assert.equal(created.json().adjustment.id, adjustment.id);
  assert.equal(staff.getCreateCount(), 1);

  const invalid = await staff.app.inject({
    method: 'POST', url: '/api/stock/adjustments', cookies: { stock_access: accessToken },
    payload: { reason: 'นับสต็อก', lines: [{ itemId: product.id, quantityAfter: '-1' }] },
  });
  assert.equal(invalid.statusCode, 400);
  assert.equal(staff.getCreateCount(), 1);
  await staff.app.close();

  const admin = await createApp(['inventory.read', 'inventory.approve'], ['admin']);
  const approved = await admin.app.inject({
    method: 'POST', url: `/api/stock/adjustments/${adjustment.id}/approve`,
    cookies: { stock_access: accessToken },
  });
  assert.equal(approved.statusCode, 200);
  assert.equal(admin.getApproveCount(), 1);
  await admin.app.close();
});

test('adjustment detail and line updates require valid IDs and update permission', async () => {
  const staff = await createApp(['inventory.read', 'inventory.update'], ['staff']);
  const invalidDetail = await staff.app.inject({
    method: 'GET', url: '/api/stock/adjustments/not-a-uuid', cookies: { stock_access: accessToken },
  });
  assert.equal(invalidDetail.statusCode, 400);
  const detail = await staff.app.inject({
    method: 'GET', url: `/api/stock/adjustments/${adjustment.id}`, cookies: { stock_access: accessToken },
  });
  assert.equal(detail.statusCode, 200);
  const invalidQuantity = await staff.app.inject({
    method: 'PATCH', url: `/api/stock/adjustments/${adjustment.id}/lines/${product.id}`,
    cookies: { stock_access: accessToken }, payload: { quantityAfter: '-0.5' },
  });
  assert.equal(invalidQuantity.statusCode, 400);
  await staff.app.close();
});

test('POST /api/stock/issue enforces inventory.create permission and validates input', async () => {
  const viewer = await createApp(['inventory.read'], ['viewer']);
  const forbidden = await viewer.app.inject({
    method: 'POST',
    url: '/api/stock/issue',
    cookies: { stock_access: accessToken },
    payload: {
      itemId: product.id,
      warehouseId: '123e4567-e89b-42d3-a456-426614174003',
      quantity: 1,
      recipientName: 'ช่างสมชาย',
    },
  });
  assert.equal(forbidden.statusCode, 403);
  assert.equal(viewer.getIssueCount(), 0);
  await viewer.app.close();

  const staff = await createApp(['inventory.read', 'inventory.create'], ['staff']);
  const invalid = await staff.app.inject({
    method: 'POST',
    url: '/api/stock/issue',
    cookies: { stock_access: accessToken },
    payload: {
      itemId: product.id,
      warehouseId: '123e4567-e89b-42d3-a456-426614174003',
      quantity: -5,
      recipientName: '',
    },
  });
  assert.equal(invalid.statusCode, 400);
  assert.equal(staff.getIssueCount(), 0);

  const success = await staff.app.inject({
    method: 'POST',
    url: '/api/stock/issue',
    cookies: { stock_access: accessToken },
    payload: {
      itemId: product.id,
      warehouseId: '123e4567-e89b-42d3-a456-426614174003',
      quantity: 2,
      recipientName: 'ช่างสมชาย (แผนกซ่อม)',
      reason: 'เปลี่ยนถ่ายน้ำมันหล่อลื่น',
    },
  });
  assert.equal(success.statusCode, 200);
  assert.equal(success.json().result.issuedQuantity, '2');
  assert.equal(staff.getIssueCount(), 1);
  await staff.app.close();
});

test('POST /api/stock/receive enforces inventory.create permission and records restock', async () => {
  const staff = await createApp(['inventory.read', 'inventory.create'], ['staff']);
  const invalid = await staff.app.inject({
    method: 'POST',
    url: '/api/stock/receive',
    cookies: { stock_access: accessToken },
    payload: {
      itemId: 'invalid-id',
      warehouseId: '123e4567-e89b-42d3-a456-426614174003',
      quantity: 0,
    },
  });
  assert.equal(invalid.statusCode, 400);
  assert.equal(staff.getReceiveCount(), 0);

  const success = await staff.app.inject({
    method: 'POST',
    url: '/api/stock/receive',
    cookies: { stock_access: accessToken },
    payload: {
      itemId: product.id,
      warehouseId: '123e4567-e89b-42d3-a456-426614174003',
      quantity: 5,
      unitCost: 350.0,
      unitSellPrice: 520.0,
      supplierName: 'บจก. เพนท์แอนด์มารีน',
      notes: 'PO-2026-088',
    },
  });
  assert.equal(success.statusCode, 200);
  assert.equal(success.json().result.receivedQuantity, '5');
  assert.equal(staff.getReceiveCount(), 1);
  await staff.app.close();
});

test('POST /api/stock/adjustments/:adjustmentId/approve maps PostgreSQL P0001 24-hour expiry to 409 Thai error', async () => {
  const app = Fastify();
  await app.register(cookie);
  await registerStockRoutes(app, {
    authRepository: {
      findActiveSession: async (tokenHash: string) => tokenHash === accessTokenHash
        ? { ...principal, roles: ['admin'], permissions: ['inventory.read', 'inventory.approve'] }
        : null,
    },
    stockService: {} as never,
    adjustmentService: {
      createDraft: async () => adjustment,
      getAdjustment: async () => adjustmentDetail,
      updateDraftLine: async () => true,
      listAdjustments: async () => [],
      approveAdjustment: async () => {
        const pgErr = new Error('Cannot approve a stock adjustment after its 24-hour expiry') as Error & { code: string };
        pgErr.code = 'P0001';
        throw pgErr;
      },
    },
  });

  const res = await app.inject({
    method: 'POST',
    url: `/api/stock/adjustments/${adjustment.id}/approve`,
    cookies: { stock_access: accessToken },
  });

  assert.equal(res.statusCode, 409);
  const body = res.json<{ message: string }>();
  assert.match(body.message, /24 ชั่วโมง/);
  assert.doesNotMatch(body.message, /24-hour expiry/i);
  await app.close();
});
