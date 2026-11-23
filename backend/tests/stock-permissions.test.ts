import assert from 'node:assert/strict';
import { test } from 'node:test';
import { stockRolePermissions } from '../src/auth/stock-permissions.js';

test('viewer receives read-only stock permissions', () => {
  assert.deepEqual(stockRolePermissions.viewer, ['read']);
});

test('staff can create and update drafts but cannot approve or export', () => {
  assert.deepEqual(stockRolePermissions.staff, ['read', 'create', 'update']);
});

test('admin receives every stock-system permission', () => {
  assert.deepEqual(stockRolePermissions.admin, ['read', 'create', 'update', 'approve', 'export']);
});
