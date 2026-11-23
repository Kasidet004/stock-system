import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { config as loadEnvironment } from 'dotenv';
import { Pool } from 'pg';
import { PostgresAlertRepository } from '../src/repositories/alert-repository.js';

loadEnvironment({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../../.env') });
const databaseUrl = process.env.DATABASE_URL;

test('PostgresAlertRepository queries and writes alert_log records under app_rw permissions', { skip: !databaseUrl }, async () => {
  const pool = new Pool({ connectionString: databaseUrl });
  const repository = new PostgresAlertRepository(pool);
  const testLogIds: string[] = [];

  try {
    // 1. Query low stock candidates
    const candidates = await repository.findLowStockCandidates();
    assert.ok(Array.isArray(candidates));

    // 2. Query history
    const history = await repository.getAlertHistory(10, 0);
    assert.ok(Array.isArray(history));

    // 3. Find a seeded item and warehouse to test writing alert_log
    const { rows: itemRows } = await pool.query(
      `SELECT id FROM inventory.items WHERE is_active = true LIMIT 1`
    );
    const { rows: whRows } = await pool.query(
      `SELECT id, manager_id FROM inventory.warehouses WHERE status = 'active' AND manager_id IS NOT NULL LIMIT 1`
    );

    if (itemRows.length > 0 && whRows.length > 0) {
      const itemId = itemRows[0].id;
      const warehouseId = whRows[0].id;
      const managerId = whRows[0].manager_id;
      const eventId = randomUUID();

      // Check notification preference
      const isEnabled = await repository.isEmailNotificationEnabled(managerId);
      assert.equal(typeof isEnabled, 'boolean');

      // Create pending alert log
      const logId = await repository.createAlertLog({
        eventId,
        itemId,
        warehouseId,
        recipientUserId: managerId,
        quantityOnHand: '1.000',
        reorderPoint: '10.000',
        deliveryStatus: 'pending',
        attemptCount: 0,
      });
      testLogIds.push(logId);
      assert.ok(logId);

      // Update to sent
      await repository.updateAlertLogDelivery(logId, 'sent');

      // Check last sent alert time
      const lastSent = await repository.getLastSentAlertTime(itemId, managerId);
      assert.ok(lastSent);
      assert.ok(lastSent instanceof Date);
    }
  } finally {
    const adminUrl = process.env.SEED_DATABASE_URL;
    if (testLogIds.length > 0 && adminUrl) {
      const adminPool = new Pool({ connectionString: adminUrl });
      try {
        await adminPool.query(
          `DELETE FROM stock_app.alert_log WHERE id = ANY($1::uuid[])`,
          [testLogIds],
        );
      } finally {
        await adminPool.end();
      }
    }
    await pool.end();
  }
});
