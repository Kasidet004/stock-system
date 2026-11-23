import assert from 'node:assert/strict';
import { test } from 'node:test';
import { productSearchSchema } from '../src/services/stock-service.js';

test('product search schema applies bounded pagination defaults', () => {
  assert.deepEqual(productSearchSchema.parse({}), { limit: 25, offset: 0 });
  assert.deepEqual(productSearchSchema.parse({ q: '  bearing  ', limit: '50', offset: '10' }), {
    q: 'bearing',
    limit: 50,
    offset: 10,
  });
});

test('product search schema rejects invalid filters and unbounded pagination', () => {
  assert.equal(productSearchSchema.safeParse({ limit: '101' }).success, false);
  assert.equal(productSearchSchema.safeParse({ offset: '10001' }).success, false);
  assert.equal(productSearchSchema.safeParse({ categoryId: 'not-a-uuid' }).success, false);
  assert.equal(productSearchSchema.safeParse({ itemType: 'unknown' }).success, false);
  assert.equal(productSearchSchema.safeParse({ q: 'x'.repeat(101) }).success, false);
});
