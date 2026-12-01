import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import cookie from '@fastify/cookie';
import Fastify from 'fastify';
import { Pool } from 'pg';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadEnvironment } from 'dotenv';
import type { SessionPrincipal } from '../src/auth/repository.js';
import { registerStockRoutes } from '../src/api/stock.js';
import { PostgresStockRepository } from '../src/repositories/stock-repository.js';
import { StockService } from '../src/services/stock-service.js';

loadEnvironment({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../../.env') });
const databaseUrl = process.env.DATABASE_URL;

const accessToken = 'product-update-test-token';
const accessTokenHash = createHash('sha256').update(accessToken).digest('hex');

async function createMockApp(permissions: string[] = ['inventory.read', 'inventory.update', 'inventory.create']) {
  const app = Fastify();
  await app.register(cookie);

  const authRepo = {
    findActiveSession: async (tokenHash: string) => {
      if (tokenHash !== accessTokenHash) return null;
      return {
        userId: 'test-user-id',
        name: 'Test Staff',
        email: 'staff@example.com',
        departmentId: 'dept-1',
        roles: ['staff'],
        permissions,
      } as SessionPrincipal;
    },
  };

  const mockStockService: any = {
    getProductById: async (id: string) => {
      if (id === '00000000-0000-0000-0000-000000000001') {
        return {
          id,
          partName: 'Test Part',
          partNo: 'TP-01',
          barcode: null,
          itemType: 'part',
          returnPolicy: 'none',
          categoryId: '00000000-0000-0000-0000-000000000002',
          categoryName: 'Cat 1',
          brandId: null,
          brandName: null,
          unitId: '00000000-0000-0000-0000-000000000003',
          unitName: 'EA',
          unitAbbreviation: 'EA',
          unitCost: 100,
          unitSellPrice: 150,
          reorderPoint: '10.000',
          isActive: true,
          quantityOnHand: '20.000',
          quantityReserved: '0.000',
          quantityAvailable: '20.000',
        };
      }
      return null;
    },
    updateProduct: async (_editorId: string, id: string, input: any) => {
      return {
        id,
        partName: input.partName || 'Updated Part',
        partNo: input.partNo || 'TP-01',
        itemType: input.itemType || 'part',
        returnPolicy: input.returnPolicy || 'none',
        categoryId: input.categoryId || 'cat-1',
        unitId: input.unitId || 'unit-1',
        unitName: 'BOX',
        unitAbbreviation: 'BOX',
        brandId: null,
        unitCost: input.unitCost ?? 100,
        unitSellPrice: input.unitSellPrice ?? 150,
        reorderPoint: input.reorderPoint ?? 10,
        isActive: input.isActive !== undefined ? input.isActive : true,
        updatedAt: new Date().toISOString(),
      };
    },
    createUnit: async (input: any) => {
      return {
        id: 'new-unit-id',
        name: input.name,
        abbreviation: input.abbreviation,
      };
    },
  };

  const mockAdjService: any = {};

  await registerStockRoutes(app, {
    authRepository: authRepo as any,
    stockService: mockStockService,
    adjustmentService: mockAdjService,
  });

  return app;
}

test('GET /api/products/:id requires inventory.read permission and returns product', async () => {
  const app = await createMockApp(['inventory.read']);
  const res = await app.inject({
    method: 'GET',
    url: '/api/products/00000000-0000-0000-0000-000000000001',
    cookies: { stock_access: accessToken },
  });
  assert.equal(res.statusCode, 200);
  const body = JSON.parse(res.body);
  assert.equal(body.product.partName, 'Test Part');
  assert.equal(body.product.unitName, 'EA');
  await app.close();
});

test('PUT /api/products/:id rejects user without inventory.update permission with 403', async () => {
  const app = await createMockApp(['inventory.read']); // missing inventory.update
  const res = await app.inject({
    method: 'PUT',
    url: '/api/products/00000000-0000-0000-0000-000000000001',
    cookies: { stock_access: accessToken },
    payload: {
      partName: 'New Name',
    },
  });
  assert.equal(res.statusCode, 403);
  await app.close();
});

test('PUT /api/products/:id updates product and UOM with inventory.update permission', async () => {
  const app = await createMockApp(['inventory.read', 'inventory.update']);
  const res = await app.inject({
    method: 'PUT',
    url: '/api/products/00000000-0000-0000-0000-000000000001',
    cookies: { stock_access: accessToken },
    payload: {
      partName: 'Updated Drill Part',
      unitId: '00000000-0000-4000-8000-000000000004',
      reorderPoint: 15,
    },
  });
  assert.equal(res.statusCode, 200);
  const body = JSON.parse(res.body);
  assert.equal(body.product.partName, 'Updated Drill Part');
  assert.equal(body.product.unitName, 'BOX');
  await app.close();
});

test('POST /api/inventory/units creates a new unit with inventory.create permission', async () => {
  const app = await createMockApp(['inventory.create']);
  const res = await app.inject({
    method: 'POST',
    url: '/api/inventory/units',
    cookies: { stock_access: accessToken },
    payload: {
      name: 'ลัง',
      abbreviation: 'ลัง',
    },
  });
  assert.equal(res.statusCode, 201);
  const body = JSON.parse(res.body);
  assert.equal(body.unit.name, 'ลัง');
  assert.equal(body.unit.abbreviation, 'ลัง');
  await app.close();
});

test('PATCH /api/products/:id/status updates active status', async () => {
  const app = await createMockApp(['inventory.update']);
  const res = await app.inject({
    method: 'PATCH',
    url: '/api/products/00000000-0000-0000-0000-000000000001/status',
    cookies: { stock_access: accessToken },
    payload: { isActive: false },
  });
  assert.equal(res.statusCode, 200);
  const body = JSON.parse(res.body);
  assert.equal(body.success, true);
  assert.equal(body.message, 'ปิดการใช้งานสินค้าเรียบร้อยแล้ว');
  assert.equal(body.product.isActive, false);
  await app.close();
});

test('DELETE /api/products/:id deactivates (soft deletes) product', async () => {
  const app = await createMockApp(['inventory.update']);
  const res = await app.inject({
    method: 'DELETE',
    url: '/api/products/00000000-0000-0000-0000-000000000001',
    cookies: { stock_access: accessToken },
  });
  assert.equal(res.statusCode, 200);
  const body = JSON.parse(res.body);
  assert.equal(body.success, true);
  assert.equal(body.message, 'ปิดการใช้งานสินค้าเรียบร้อยแล้ว');
  assert.equal(body.product.isActive, false);
  await app.close();
});

test('POST /api/products/:id/reactivate reactivates product', async () => {
  const app = await createMockApp(['inventory.update']);
  const res = await app.inject({
    method: 'POST',
    url: '/api/products/00000000-0000-0000-0000-000000000001/reactivate',
    cookies: { stock_access: accessToken },
  });
  assert.equal(res.statusCode, 200);
  const body = JSON.parse(res.body);
  assert.equal(body.success, true);
  assert.equal(body.message, 'เปิดการใช้งานสินค้าเรียบร้อยแล้ว');
  assert.equal(body.product.isActive, true);
  await app.close();
});

test('Integration: updateProduct in PostgreSQL repository updates unit_id and writes audit log', { skip: !databaseUrl }, async () => {
  const pool = new Pool({ connectionString: databaseUrl });
  try {
    const repo = new PostgresStockRepository(pool);
    const userRes = await pool.query<{ id: string }>('SELECT id FROM core.users WHERE is_active = true LIMIT 1');
    const partRes = await pool.query<{ id: string; unit_id: string; part_name: string }>(
      'SELECT id, unit_id, part_name FROM inventory.items WHERE is_active = true LIMIT 1',
    );
    const unitsRes = await pool.query<{ id: string; name: string }>(
      'SELECT id, name FROM inventory.units WHERE is_active = true LIMIT 2',
    );

    if (!userRes.rows[0] || !partRes.rows[0] || unitsRes.rows.length < 2) {
      return;
    }

    const userId = userRes.rows[0].id;
    const item = partRes.rows[0];
    const targetUnit = unitsRes.rows.find((u) => u.id !== item.unit_id) || unitsRes.rows[0];

    // 1. Update product unitId
    const updated = await repo.updateProduct(userId, item.id, {
      unitId: targetUnit.id,
      reorderPoint: 12,
    });

    assert.equal(updated.id, item.id);
    assert.equal(updated.unitId, targetUnit.id);
    assert.equal(updated.unitName, targetUnit.name);

    // 2. Verify in DB directly
    const verifyRes = await pool.query<{ unit_id: string; reorder_point: string }>(
      'SELECT unit_id, reorder_point::text FROM inventory.items WHERE id = $1',
      [item.id],
    );
    assert.equal(verifyRes.rows[0].unit_id, targetUnit.id);
    assert.equal(Number(verifyRes.rows[0].reorder_point), 12);

    // 3. Verify audit log entry
    const auditRes = await pool.query<{ id: string; action: string }>(
      `SELECT id, action FROM core.audit_logs WHERE entity_id = $1 AND action = 'stock.item.update' ORDER BY created_at DESC LIMIT 1`,
      [item.id],
    );
    assert.ok(auditRes.rows.length > 0);
    assert.equal(auditRes.rows[0].action, 'stock.item.update');

    // 4. Restore original unitId
    await repo.updateProduct(userId, item.id, {
      unitId: item.unit_id,
    });
  } finally {
    await pool.end();
  }
});
