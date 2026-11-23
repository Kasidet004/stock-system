import assert from 'node:assert/strict';
import { test } from 'node:test';
import { startAlertScheduler, stopAlertScheduler } from '../src/jobs/scheduler.js';
import type { LowStockAlertService } from '../src/services/low-stock-alert-service.js';

test('startAlertScheduler rejects invalid CRON expressions with an informative error', () => {
  const dummyService = {} as LowStockAlertService;
  assert.throws(
    () => startAlertScheduler(dummyService, { cronExpression: 'not-a-valid-cron' }),
    /Invalid CRON expression/,
  );
  stopAlertScheduler();
});

test('startAlertScheduler accepts valid CRON expression and stops cleanly', () => {
  const dummyService = {} as LowStockAlertService;
  const task = startAlertScheduler(dummyService, { cronExpression: '0 8 * * *' });
  assert.ok(task);
  stopAlertScheduler();
});
