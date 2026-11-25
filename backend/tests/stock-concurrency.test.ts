import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import { test } from 'node:test';
import { config as loadEnvironment } from 'dotenv';
import { Pool, type PoolClient } from 'pg';

loadEnvironment({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../../.env') });
const adminUrl = process.env.SEED_DATABASE_URL;
const appUrl = process.env.DATABASE_URL;

test('concurrent approvals serialize by item and preserve the balance without persistent test movements', {
  skip: !adminUrl || !appUrl,
}, async () => {
  const adminPool = new Pool({ connectionString: adminUrl });
  const appPool = new Pool({ connectionString: appUrl });
  const adjustmentIds = [randomUUID(), randomUUID()];
  let firstClient: PoolClient | undefined;
  let secondClient: PoolClient | undefined;

  try {
    const seedResult = await adminPool.query<{
      itemId: string;
      warehouseId: string;
      locationId: string;
      lotId: string | null;
      actorId: string;
      quantity: string;
    }>(
      `SELECT item.id AS "itemId", balance.warehouse_id AS "warehouseId",
              balance.location_id AS "locationId", balance.lot_id AS "lotId",
              item.created_by AS "actorId",
              balance.quantity_on_hand::text AS quantity
       FROM inventory.items AS item
       JOIN inventory.stock_location_balances AS balance ON balance.item_id = item.id
       WHERE item.part_no = 'SEED-ITEM-001' AND item.is_active = true
       ORDER BY balance.location_id LIMIT 1`,
    );
    const seed = seedResult.rows[0];
    assert.ok(seed, 'fake Phase 1 seed stock must exist');
    assert.notEqual(seed.quantity, '0.000', 'fake seed location must have stock to adjust');

    const actorResult = await adminPool.query<{ id: string }>(
      `SELECT user_role.user_id AS id
       FROM core.user_roles AS user_role
       JOIN core.roles AS role ON role.id = user_role.role_id
       WHERE role.name = 'Seed Admin (fake)' LIMIT 1`,
    );
    const approverId = actorResult.rows[0]?.id ?? seed.actorId;
    const targetQty = (Number(seed.quantity) + 5).toFixed(3);
    const setupClient = await adminPool.connect();
    try {
      await setupClient.query('BEGIN');
      for (const [index, adjustmentId] of adjustmentIds.entries()) {
        await setupClient.query(
          `INSERT INTO inventory.stock_adjustments (id, adjustment_no, reason, adjusted_by)
           VALUES ($1, $2, 'Temporary concurrency integration test', $3)`,
          [adjustmentId, `TEST-${adjustmentId}`, seed.actorId],
        );
        await setupClient.query(
          `INSERT INTO inventory.stock_adjustment_lines
             (adjustment_id, item_id, warehouse_id, location_id, lot_id, quantity_before, quantity_after)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [adjustmentId, seed.itemId, seed.warehouseId, seed.locationId, seed.lotId, seed.quantity, targetQty],
        );
      }
      await setupClient.query('COMMIT');
    } catch (setupErr) {
      await setupClient.query('ROLLBACK').catch(() => undefined);
      throw setupErr;
    } finally {
      setupClient.release();
    }

    firstClient = await adminPool.connect();
    secondClient = await adminPool.connect();
    await firstClient.query('BEGIN');
    await secondClient.query('BEGIN');
    const firstPid = (await firstClient.query<{ pid: number }>('SELECT pg_backend_pid() AS pid')).rows[0]?.pid;
    const secondPid = (await secondClient.query<{ pid: number }>('SELECT pg_backend_pid() AS pid')).rows[0]?.pid;
    assert.ok(firstPid && secondPid);

    const firstApproval = await firstClient.query<{ approved: boolean }>(
      'SELECT stock_app.approve_stock_adjustment($1, $2) AS approved',
      [adjustmentIds[0], approverId],
    );
    assert.ok(firstApproval.rows[0]?.approved);

    let secondCompleted = false;
    const secondApprovalPromise = secondClient.query<{ approved: boolean }>(
      'SELECT stock_app.approve_stock_adjustment($1, $2) AS approved',
      [adjustmentIds[1], approverId],
    ).then((result) => {
      secondCompleted = true;
      return result;
    });

    let blockedByFirst = false;
    const waitDeadline = Date.now() + 3000;
    while (Date.now() < waitDeadline && !secondCompleted) {
      const waiting = await adminPool.query<{ blockers: number[] }>(
        'SELECT pg_blocking_pids($1) AS blockers', [secondPid],
      );
      if (waiting.rows[0]?.blockers.includes(firstPid)) {
        blockedByFirst = true;
        break;
      }
      await delay(25);
    }
    assert.equal(blockedByFirst, true, 'second approval should wait on the first item lock');

    await firstClient.query('ROLLBACK');
    firstClient.release();
    firstClient = undefined;

    const secondApproval = await secondApprovalPromise;
    assert.ok(secondApproval.rows[0]?.approved);
    const insideTransaction = await secondClient.query<{ quantity: string }>(
      `SELECT quantity_on_hand::text AS quantity FROM inventory.stock_location_balances
       WHERE item_id = $1 AND warehouse_id = $2 AND location_id = $3 AND (lot_id = $4 OR ($4 IS NULL AND lot_id IS NULL))`,
      [seed.itemId, seed.warehouseId, seed.locationId, seed.lotId],
    );
    assert.equal(insideTransaction.rows[0]?.quantity, targetQty);
    const ledgerTotal = await secondClient.query<{ quantity: string }>(
      `SELECT COALESCE(SUM(quantity), 0.000)::text AS quantity FROM inventory.stock_ledger
       WHERE (part_id = $1 OR item_id = $1) AND (lot_id = $2 OR ($2 IS NULL AND lot_id IS NULL))`,
      [seed.itemId, seed.lotId],
    );
    assert.equal(ledgerTotal.rows[0]?.quantity, insideTransaction.rows[0]?.quantity);
    await secondClient.query('ROLLBACK');
    secondClient.release();
    secondClient = undefined;

    const unchanged = await adminPool.query<{ quantity: string }>(
      `SELECT quantity_on_hand::text AS quantity FROM inventory.stock_location_balances
       WHERE item_id = $1 AND warehouse_id = $2 AND location_id = $3 AND (lot_id = $4 OR ($4 IS NULL AND lot_id IS NULL))`,
      [seed.itemId, seed.warehouseId, seed.locationId, seed.lotId],
    );
    assert.equal(unchanged.rows[0]?.quantity, seed.quantity);
  } finally {
    if (firstClient) {
      await firstClient.query('ROLLBACK').catch(() => undefined);
      firstClient.release();
    }
    if (secondClient) {
      await secondClient.query('ROLLBACK').catch(() => undefined);
      secondClient.release();
    }
    await adminPool.query(
      `DELETE FROM inventory.stock_adjustments
       WHERE id = ANY($1::uuid[]) AND status = 'draft'`,
      [adjustmentIds],
    );
    await appPool.end();
    await adminPool.end();
  }
});
