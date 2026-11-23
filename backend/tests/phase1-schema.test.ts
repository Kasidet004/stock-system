import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const migrationFiles = [
  new URL('../migrations/0000_typical_rockslide.sql', import.meta.url),
  new URL('../migrations/0001_chat-stock-view.sql', import.meta.url),
  new URL('../migrations/0002_warehouse-manager-view.sql', import.meta.url),
];

test('Phase 1 migrations only create stock_app objects', async () => {
  const migrations = await Promise.all(migrationFiles.map((file) => readFile(file, 'utf8')));
  const sql = migrations.join('\n');
  assert.match(sql, /CREATE SCHEMA IF NOT EXISTS "stock_app"/);
  assert.doesNotMatch(sql, /CREATE TABLE "(?:core|inventory|procurement)"\./);
  assert.doesNotMatch(sql, /UPDATE\s+inventory\.stock_(?:location_)?balances/i);
});

test('chat stock view does not expose cost, price, or user fields', async () => {
  const sql = await readFile(migrationFiles[1], 'utf8');
  const chatView = sql.split('CREATE VIEW stock_app.v_chat_stock')[1]?.split('--> statement-breakpoint')[0];
  assert.ok(chatView, 'chat stock view migration exists');
  assert.doesNotMatch(chatView, /unit_cost|sell_price|password_hash|email/i);
});
