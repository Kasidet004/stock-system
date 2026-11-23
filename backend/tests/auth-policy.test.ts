import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hashLoginIdentifier, isAllowedEmailDomain, normalizeEmail, isAuthorized } from '../src/auth/policy.js';

test('normalizes login email with trim and lowercase', () => {
  assert.equal(normalizeEmail('  STAFF@EXAMPLE.COM '), 'staff@example.com');
});

test('login lockout identifier is stable for normalized email and pepper-specific', () => {
  assert.equal(hashLoginIdentifier(' Staff@Example.com ', 'pepper-a'), hashLoginIdentifier('staff@example.com', 'pepper-a'));
  assert.notEqual(hashLoginIdentifier('staff@example.com', 'pepper-a'), hashLoginIdentifier('staff@example.com', 'pepper-b'));
});

test('empty allowlist denies every email', () => {
  assert.equal(isAllowedEmailDomain('staff@example.com', []), false);
});

test('email allowlist matches whole domain only', () => {
  assert.equal(isAllowedEmailDomain('Staff@Example.com', ['example.com']), true);
  assert.equal(isAllowedEmailDomain('staff@sub.example.com', ['example.com']), false);
});

test('viewer without stock update permission is denied', () => {
  assert.equal(isAuthorized({ permissions: ['inventory.read'], departmentId: null }, 'inventory.update', null), false);
});

test('staff permission remains department scoped', () => {
  assert.equal(isAuthorized({ permissions: ['inventory.update'], departmentId: 'dept-a' }, 'inventory.update', 'dept-a'), true);
  assert.equal(isAuthorized({ permissions: ['inventory.update'], departmentId: 'dept-a' }, 'inventory.update', 'dept-b'), false);
});

test('admin permission can cross department scope', () => {
  assert.equal(isAuthorized({ permissions: ['inventory.update'], departmentId: null, isAdmin: true }, 'inventory.update', 'dept-b'), true);
});
