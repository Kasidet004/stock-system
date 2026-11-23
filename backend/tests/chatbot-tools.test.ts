import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PostgresChatbotToolHandlers, escapeSqlWildcards } from '../src/chatbot/tools/tool-handlers.js';

test('escapeSqlWildcards escapes %, _ and backslash correctly', () => {
  assert.equal(escapeSqlWildcards('100%'), '100\\%');
  assert.equal(escapeSqlWildcards('item_01'), 'item\\_01');
  assert.equal(escapeSqlWildcards('c:\\path'), 'c:\\\\path');
  assert.equal(escapeSqlWildcards('normal'), 'normal');
});

test('PostgresChatbotToolHandlers handles queries and unknown tool safely with mock pool', async () => {
  const recordedQueries: Array<{ text: string; values: unknown[] }> = [];

  const mockPool = {
    query: async (text: string, values: unknown[]) => {
      recordedQueries.push({ text, values });

      if (text.includes('WHERE part_no = $1 OR barcode = $1 OR part_name ILIKE $2')) {
        // Simulating get_stock
        if (values[0] === 'SEED-ITEM-001') {
          return {
            rows: [
              {
                item_id: 'item-1',
                part_no: 'SEED-ITEM-001',
                part_name: 'Seed item (fake)',
                barcode: '885000000001',
                item_type: 'part',
                category_name: 'Hardware',
                brand_name: 'BrandSeed',
                quantity_on_hand: '12.000',
                reorder_point: '5.000',
                equivalent_group_id: 'grp-1',
              },
            ],
          };
        }
        return { rows: [] };
      }

      if (text.includes('ORDER BY (reorder_point - quantity_on_hand) DESC')) {
        // Simulating list_low_stock
        return {
          rows: [
            {
              part_no: 'LOW-001',
              part_name: 'Low stock item',
              category_name: 'Parts',
              brand_name: 'BrandX',
              quantity_on_hand: '1.000',
              reorder_point: '10.000',
              shortage_quantity: '9.000',
            },
          ],
        };
      }

      if (text.includes('WHERE equivalent_group_id = $1 AND item_id != $2')) {
        // Simulating equivalent items
        return {
          rows: [
            {
              part_no: 'EQ-002',
              part_name: 'Equivalent Bearing',
              category_name: 'Bearing',
              brand_name: 'BrandY',
              quantity_on_hand: '5.000',
            },
          ],
        };
      }

      if (text.includes('equivalent_group_id')) {
        // Simulating base item for equivalent search
        return {
          rows: [
            {
              item_id: 'item-1',
              part_no: 'SEED-ITEM-001',
              part_name: 'Seed item (fake)',
              equivalent_group_id: 'grp-1',
            },
          ],
        };
      }

      // Default empty
      return { rows: [] };
    },
  } as unknown as import('pg').Pool;

  const handlers = new PostgresChatbotToolHandlers(mockPool);

  // 1. get_stock for existing item
  const stockRes = (await handlers.execute('get_stock', { query: 'SEED-ITEM-001' })) as {
    found: boolean;
    items: Array<Record<string, unknown>>;
  };
  assert.equal(stockRes.found, true);
  assert.equal(stockRes.items.length, 1);
  assert.equal(stockRes.items[0].part_no, 'SEED-ITEM-001');
  assert.equal('unit_cost' in stockRes.items[0], false);
  assert.equal('unit_sell_price' in stockRes.items[0], false);

  // 2. get_stock for non-existing item
  const missingRes = (await handlers.execute('get_stock', { query: 'MISSING-001' })) as {
    found: boolean;
    message: string;
  };
  assert.equal(missingRes.found, false);
  assert.ok(missingRes.message.includes('ไม่พบข้อมูลสินค้า'));

  // 3. list_low_stock
  const lowRes = (await handlers.execute('list_low_stock', {})) as {
    totalLowStock: number;
    items: Array<Record<string, unknown>>;
  };
  assert.equal(lowRes.totalLowStock, 1);
  assert.equal(lowRes.items[0].part_no, 'LOW-001');

  // 4. get_equivalent_products
  const eqRes = (await handlers.execute('get_equivalent_products', { query: 'SEED-ITEM-001' })) as {
    found: boolean;
    equivalents: Array<Record<string, unknown>>;
  };
  assert.equal(eqRes.found, true);
  assert.equal(eqRes.equivalents.length, 1);
  assert.equal(eqRes.equivalents[0].part_no, 'EQ-002');

  // 5. Unknown tool
  const unknownRes = (await handlers.execute('drop_database', {})) as { error: string };
  assert.ok(unknownRes.error.includes('ไม่รู้จักฟังก์ชันเครื่องมือ'));
});
