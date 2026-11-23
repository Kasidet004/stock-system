import assert from 'node:assert/strict';
import { test } from 'node:test';
import { stockAdjustmentDraftSchema } from '../src/services/stock-adjustment-service.js';

const validLine = {
  itemId: '123e4567-e89b-42d3-a456-426614174000',
  warehouseId: '123e4567-e89b-42d3-a456-426614174001',
  locationId: '123e4567-e89b-42d3-a456-426614174002',
  quantityAfter: '0.125',
};

test('stock adjustment draft accepts exact decimal strings and trims the reason', () => {
  assert.deepEqual(stockAdjustmentDraftSchema.parse({ reason: ' Cycle count ', lines: [validLine] }), {
    reason: 'Cycle count',
    lines: [validLine],
  });
});

test('stock adjustment draft rejects negative quantities and precision beyond three decimals', () => {
  assert.equal(stockAdjustmentDraftSchema.safeParse({ reason: 'Count', lines: [{ ...validLine, quantityAfter: '-1' }] }).success, false);
  assert.equal(stockAdjustmentDraftSchema.safeParse({ reason: 'Count', lines: [{ ...validLine, quantityAfter: '1.0001' }] }).success, false);
  assert.equal(stockAdjustmentDraftSchema.safeParse({ reason: 'Count', lines: [{ ...validLine, quantityAfter: '1000000000' }] }).success, false);
});

test('stock adjustment draft rejects no lines and duplicate item-location targets', () => {
  assert.equal(stockAdjustmentDraftSchema.safeParse({ reason: 'Count', lines: [] }).success, false);
  assert.equal(stockAdjustmentDraftSchema.safeParse({ reason: 'Count', lines: [validLine, validLine] }).success, false);
});
