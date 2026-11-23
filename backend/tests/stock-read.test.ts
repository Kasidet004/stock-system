import assert from 'node:assert/strict';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { config as loadEnvironment } from 'dotenv';
import { Pool } from 'pg';
import { PostgresStockRepository } from '../src/repositories/stock-repository.js';

loadEnvironment({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../../.env') });
const databaseUrl = process.env.DATABASE_URL;

test('stock search returns the fake seed item without price or cost fields', { skip: !databaseUrl }, async () => {
  const pool = new Pool({ connectionString: databaseUrl });
  try {
    const repository = new PostgresStockRepository(pool);
    const products = await repository.searchProducts({ q: 'SEED-ITEM-001', limit: 10, offset: 0 });
    const seededProduct = products.find((product) => product.partNo === 'SEED-ITEM-001');
    assert.ok(seededProduct);
    assert.equal(seededProduct.partName, 'Seed item (fake)');
    assert.equal('unitCost' in seededProduct, false);
    assert.equal('unitSellPrice' in seededProduct, false);
  } finally {
    await pool.end();
  }
});

test('stock search treats SQL wildcard characters as literal text', { skip: !databaseUrl }, async () => {
  const pool = new Pool({ connectionString: databaseUrl });
  try {
    const repository = new PostgresStockRepository(pool);
    assert.deepEqual(await repository.searchProducts({ q: '%', limit: 10, offset: 0 }), []);
    assert.deepEqual(await repository.searchProducts({ q: '_', limit: 10, offset: 0 }), []);
  } finally {
    await pool.end();
  }
});

test('stock detail returns exact decimal-string aggregates across warehouses and lots', { skip: !databaseUrl }, async () => {
  const pool = new Pool({ connectionString: databaseUrl });
  try {
    const repository = new PostgresStockRepository(pool);
    const searchResults = await repository.searchProducts({ q: 'SEED-ITEM-001', limit: 10, offset: 0 });
    const seededProduct = searchResults.find((product) => product.partNo === 'SEED-ITEM-001');
    assert.ok(seededProduct);

    const stock = await repository.getProductStock(seededProduct.id);
    assert.ok(stock);
    assert.equal(stock.quantityOnHand, '12.000');
    assert.equal(stock.quantityReserved, '0.000');
    assert.equal(stock.quantityAvailable, '12.000');
    assert.equal(stock.warehouses.length, 1);
    assert.equal(stock.warehouses[0]?.quantityOnHand, '12.000');
  } finally {
    await pool.end();
  }
});
