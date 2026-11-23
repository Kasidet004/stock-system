import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { config as loadEnvironment } from 'dotenv';
import { Pool } from 'pg';
import { PostgresStockAdjustmentRepository } from '../src/repositories/stock-adjustment-repository.js';

loadEnvironment({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../../.env') });
const adminUrl = process.env.SEED_DATABASE_URL;
const appUrl = process.env.DATABASE_URL;

test('app_rw can create, read, and update only its own stock adjustment draft', {
  skip: !adminUrl || !appUrl,
}, async () => {
  const adminPool = new Pool({ connectionString: adminUrl });
  const appPool = new Pool({ connectionString: appUrl });
  const repository = new PostgresStockAdjustmentRepository(appPool);
  const emptyAdjustmentId = randomUUID();

  try {
    const grants = await adminPool.query<{
      canUpdateBalance: boolean;
      canInsertLedger: boolean;
      canApprove: boolean;
    }>(
      `SELECT has_column_privilege('app_rw', 'inventory.stock_balances', 'quantity_on_hand', 'UPDATE') AS "canUpdateBalance",
              has_table_privilege('app_rw', 'inventory.stock_ledger', 'INSERT') AS "canInsertLedger",
              has_function_privilege('app_rw', 'stock_app.approve_stock_adjustment(uuid, uuid)', 'EXECUTE') AS "canApprove"`,
    );
    assert.deepEqual(grants.rows[0], { canUpdateBalance: false, canInsertLedger: false, canApprove: true });

    const seedResult = await adminPool.query<{
      itemId: string;
      warehouseId: string;
      locationId: string;
      actorId: string;
      managerId: string | null;
      quantity: string;
    }>(
      `SELECT item.id AS "itemId", balance.warehouse_id AS "warehouseId",
              balance.location_id AS "locationId", item.created_by AS "actorId",
              warehouse.manager_id AS "managerId",
              balance.quantity_on_hand::text AS quantity
       FROM inventory.items AS item
       JOIN inventory.stock_location_balances AS balance ON balance.item_id = item.id
       JOIN inventory.warehouses AS warehouse ON warehouse.id = balance.warehouse_id
       WHERE item.part_no = 'SEED-ITEM-001' AND item.is_active = true
       ORDER BY balance.location_id LIMIT 1`,
    );
    const seed = seedResult.rows[0];
    assert.ok(seed, 'fake Phase 1 seed stock must exist');
    const outsiderId = randomUUID();
    await adminPool.query(
      `INSERT INTO core.users (id, name, email, is_active)
       VALUES ($1, 'Fake Phase 3 test user', $2, true)`,
      [outsiderId, `phase3-test-${outsiderId}@example.invalid`],
    );
    const outOfScopeDraftId = randomUUID();
    await adminPool.query(
      `INSERT INTO inventory.stock_adjustments (id, adjustment_no, reason, adjusted_by)
       VALUES ($1, $2, 'Temporary out-of-scope visibility test', $3)`,
      [outOfScopeDraftId, `TEST-${outOfScopeDraftId}`, outsiderId],
    );
    await adminPool.query(
      `INSERT INTO inventory.stock_adjustment_lines
         (adjustment_id, item_id, warehouse_id, location_id, quantity_before, quantity_after)
       VALUES ($1, $2, $3, $4, $5, $5)`,
      [outOfScopeDraftId, seed.itemId, seed.warehouseId, seed.locationId, seed.quantity],
    );
    assert.equal(
      await repository.getAdjustment({ userId: outsiderId, isAdmin: false }, outOfScopeDraftId),
      null,
      'a staff member cannot view an adjustment for a warehouse they do not manage',
    );
    const draftInput = {
      reason: 'Temporary draft repository integration test',
      lines: [{
        itemId: seed.itemId,
        warehouseId: seed.warehouseId,
        locationId: seed.locationId,
        quantityAfter: seed.quantity,
      }],
    };
    await assert.rejects(
      repository.createDraft({ userId: outsiderId, isAdmin: false }, draftInput),
      (error: unknown) => typeof error === 'object' && error !== null && 'statusCode' in error
        && error.statusCode === 403,
    );

    const actor = { userId: seed.actorId, isAdmin: true };
    const created = await repository.createDraft(actor, draftInput);
    assert.equal(created.status, 'draft');

    const ownDraft = await repository.getAdjustment(actor, created.id);
    assert.equal(ownDraft?.lines[0]?.quantityAfter, seed.quantity);
    const otherStaff = { userId: outsiderId, isAdmin: false };
    assert.equal(await repository.getAdjustment(otherStaff, created.id), null);

    const lineId = ownDraft?.lines[0]?.id;
    assert.ok(lineId);
    assert.equal(await repository.updateDraftLine(actor, created.id, lineId, seed.quantity), true);
    assert.equal(await repository.updateDraftLine(otherStaff, created.id, lineId, seed.quantity), false);

    await adminPool.query(
      `INSERT INTO inventory.stock_adjustments (id, adjustment_no, reason, adjusted_by)
       VALUES ($1, $2, 'Temporary failed approval integration test', $3)`,
      [emptyAdjustmentId, `TEST-${emptyAdjustmentId}`, seed.actorId],
    );
    const approvalClient = await appPool.connect();
    try {
      await approvalClient.query('BEGIN');
      await assert.rejects(
        approvalClient.query('SELECT stock_app.approve_stock_adjustment($1, $2)', [emptyAdjustmentId, seed.actorId]),
        (error: unknown) => typeof error === 'object' && error !== null && 'code' in error
          && error.code === 'IV004',
      );
      await approvalClient.query('ROLLBACK');
    } finally {
      approvalClient.release();
    }
    const failedApproval = await adminPool.query<{ status: string }>(
      'SELECT status::text AS status FROM inventory.stock_adjustments WHERE id = $1',
      [emptyAdjustmentId],
    );
    assert.equal(failedApproval.rows[0]?.status, 'draft', 'failed approval must roll back its status change');
  } finally {
    await adminPool.query(
      `DELETE FROM inventory.stock_adjustments
       WHERE (reason IN ('Temporary draft repository integration test',
                         'Temporary failed approval integration test',
                         'Temporary out-of-scope visibility test'))
         AND status = 'draft'`,
    );
    await adminPool.query('DELETE FROM core.users WHERE email LIKE $1', ['phase3-test-%@example.invalid']);
    await appPool.end();
    await adminPool.end();
  }
});
