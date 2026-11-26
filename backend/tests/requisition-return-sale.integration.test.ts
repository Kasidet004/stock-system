import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Pool } from 'pg';
import { PostgresStockRepository } from '../src/repositories/stock-repository.js';

const databaseUrl = process.env.DATABASE_URL || 'postgresql://app_rw:Test_1@localhost:5432/stockdb';

test('Requisition, Return, and Sale integration tests', async (t) => {
  const pool = new Pool({ connectionString: databaseUrl });
  const repo = new PostgresStockRepository(pool);

  // 1. Get an existing active item and user
  const itemRes = await pool.query<{ id: string; part_name: string }>(
    `SELECT id, part_name FROM inventory.items WHERE is_active = true ORDER BY id ASC LIMIT 1`
  );
  assert.ok(itemRes.rows.length > 0, 'Must have at least 1 item in stockdb');
  const testItem = itemRes.rows[0];
  await pool.query(`UPDATE inventory.items SET return_policy = 'full' WHERE id = $1`, [testItem.id]);

  const userRes = await pool.query<{ id: string }>(
    `SELECT id FROM core.users WHERE is_active = true LIMIT 1`
  );
  assert.ok(userRes.rows.length > 0, 'Must have at least 1 user in stockdb');
  const testUserId = userRes.rows[0].id;

  const whRes = await pool.query<{ id: string }>(
    `SELECT id FROM inventory.warehouses WHERE status = 'active' OR status IS NULL LIMIT 1`
  );
  const testWarehouseId = whRes.rows[0].id;

  // Check current stock of the item
  const initialStockRes = await pool.query<{ total: string }>(
    `SELECT COALESCE(SUM(quantity_on_hand), 0)::text as total FROM inventory.stock_balances WHERE item_id = $1`,
    [testItem.id]
  );
  const initialStock = Number(initialStockRes.rows[0].total);

  // Restock if initialStock is 0 so we have enough to test
  if (initialStock < 10) {
    await repo.recordStockReceipt({
      itemId: testItem.id,
      quantity: 20,
      warehouseId: testWarehouseId,
      performedBy: testUserId,
      notes: 'Initial seed for test',
    });
  }

  const stockBeforeReqRes = await pool.query<{ total: string }>(
    `SELECT COALESCE(SUM(quantity_on_hand), 0)::text as total FROM inventory.stock_balances WHERE item_id = $1`,
    [testItem.id]
  );
  const stockBeforeReq = Number(stockBeforeReqRes.rows[0].total);

  let createdRequisitionId = '';

  await t.test('1. Create requisition (issue stock for borrowing)', async () => {
    const expectedReturnDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(); // 3 days in future
    const res = await repo.createRequisition({
      warehouseId: testWarehouseId,
      borrowerName: 'ช่างทดสอบ สมชาย',
      department: 'ช่างซ่อมบำรุง',
      reason: 'เบิกไปซ่อมหน้างาน A',
      expectedReturnDate,
      performedBy: testUserId,
      items: [
        { itemId: testItem.id, quantity: 2 },
      ],
    });

    assert.ok(res.requisitionId);
    assert.ok(res.requisitionNo.startsWith('REQ-'));
    assert.equal(res.borrowerName, 'ช่างทดสอบ สมชาย');
    assert.equal(res.itemsCount, 1);
    createdRequisitionId = res.requisitionId;

    // Verify stock was deducted by 2
    const stockAfterReqRes = await pool.query<{ total: string }>(
      `SELECT COALESCE(SUM(quantity_on_hand), 0)::text as total FROM inventory.stock_balances WHERE item_id = $1`,
      [testItem.id]
    );
    const stockAfterReq = Number(stockAfterReqRes.rows[0].total);
    assert.equal(stockAfterReq, stockBeforeReq - 2);
  });

  await t.test('2. Query pending requisitions', async () => {
    const pending = await repo.getPendingRequisitions('สมชาย');
    assert.ok(pending.length > 0);
    const found = pending.find(p => p.id === createdRequisitionId);
    assert.ok(found);
    assert.equal(found.status, 'pending');
    assert.equal(found.items.length, 1);
    assert.equal(Number(found.items[0].quantityIssued), 2);
    assert.equal(Number(found.items[0].quantityReturned), 0);
    assert.equal(Number(found.items[0].remainingQuantity), 2);
    assert.equal(found.isOverdue, false); // expected return is 3 days in future
  });

  await t.test('3. Record partial return (คืน 1 จาก 2 ชิ้น)', async () => {
    const pending = await repo.getPendingRequisitions('สมชาย');
    const req = pending.find(p => p.id === createdRequisitionId)!;
    const reqItem = req.items[0];

    const returnRes = await repo.recordReturn({
      requisitionId: createdRequisitionId,
      returnerName: 'ช่างทดสอบ สมชาย',
      receivedBy: testUserId,
      notes: 'คืนสว่านตัวที่ 1 สภาพปกติ',
      items: [
        { requisitionItemId: reqItem.id, quantity: 1, condition: 'good' },
      ],
    });

    assert.ok(returnRes.returnId);
    assert.ok(returnRes.returnNo.startsWith('RET-'));
    assert.equal(returnRes.requisitionStatus, 'partially_returned');
    assert.equal(returnRes.isOverdue, false);

    // Stock should increase by 1
    const stockAfterReturnRes = await pool.query<{ total: string }>(
      `SELECT COALESCE(SUM(quantity_on_hand), 0)::text as total FROM inventory.stock_balances WHERE item_id = $1`,
      [testItem.id]
    );
    const stockAfterReturn = Number(stockAfterReturnRes.rows[0].total);
    assert.equal(stockAfterReturn, stockBeforeReq - 1);
  });

  await t.test('4. Prevent over-return (พยายามคืนเกินกว่าที่เหลือ)', async () => {
    const pending = await repo.getPendingRequisitions('สมชาย');
    const req = pending.find(p => p.id === createdRequisitionId)!;
    const reqItem = req.items[0];

    // Remains 1, but trying to return 5 -> should fail
    await assert.rejects(async () => {
      await repo.recordReturn({
        requisitionId: createdRequisitionId,
        returnerName: 'ช่างทดสอบ สมชาย',
        receivedBy: testUserId,
        items: [
          { requisitionItemId: reqItem.id, quantity: 5, condition: 'good' },
        ],
      });
    }, /ไม่สามารถบันทึกยอดรวม.*เกินจำนวนที่เบิก/);
  });

  await t.test('5. Complete return with consumed items (ใช้ไปในงาน 1 ชิ้นจนหมด)', async () => {
    const pending = await repo.getPendingRequisitions('สมชาย');
    const req = pending.find(p => p.id === createdRequisitionId)!;
    const reqItem = req.items[0];

    // Remaining is 1: record as consumed (quantityReturned = 0, quantityConsumed = 1)
    const returnRes = await repo.recordReturn({
      requisitionId: createdRequisitionId,
      returnerName: 'ช่างทดสอบ สมชาย',
      receivedBy: testUserId,
      notes: 'ใช้พัสดุชิ้นที่ 2 ในงานติดตั้งจนหมด',
      items: [
        { requisitionItemId: reqItem.id, quantityReturned: 0, quantityConsumed: 1 },
      ],
    });

    assert.equal(returnRes.requisitionStatus, 'completed');

    // Consumed does NOT increase stock_balances (stock remains unchanged from after first return)
    const stockAfterConsumedRes = await pool.query<{ total: string }>(
      `SELECT COALESCE(SUM(quantity_on_hand), 0)::text as total FROM inventory.stock_balances WHERE item_id = $1`,
      [testItem.id]
    );
    const stockAfterConsumed = Number(stockAfterConsumedRes.rows[0].total);
    assert.equal(stockAfterConsumed, stockBeforeReq - 1);

    // Should no longer be in pending list
    const updatedPending = await repo.getPendingRequisitions('สมชาย');
    const stillPending = updatedPending.find(p => p.id === createdRequisitionId);
    assert.equal(stillPending, undefined, 'Requisition should no longer be pending');
  });

  await t.test('6. Record sale (ตัดสต็อกขาย + บันทึกราคา)', async () => {
    const stockBeforeSaleRes = await pool.query<{ total: string }>(
      `SELECT COALESCE(SUM(quantity_on_hand), 0)::text as total FROM inventory.stock_balances WHERE item_id = $1`,
      [testItem.id]
    );
    const stockBeforeSale = Number(stockBeforeSaleRes.rows[0].total);

    const saleRes = await repo.recordSale({
      warehouseId: testWarehouseId,
      customerName: 'บริษัท ทดสอบ การค้า จำกัด',
      customerPhone: '081-234-5678',
      paymentMethod: 'transfer',
      soldBy: testUserId,
      items: [
        { itemId: testItem.id, quantity: 1, unitPrice: 250 },
      ],
    });

    assert.ok(saleRes.saleId);
    assert.ok(saleRes.saleNo.startsWith('SALE-'));
    assert.equal(saleRes.customerName, 'บริษัท ทดสอบ การค้า จำกัด');
    assert.equal(Number(saleRes.totalAmount), 250);

    // Stock should be deducted by 1
    const stockAfterSaleRes = await pool.query<{ total: string }>(
      `SELECT COALESCE(SUM(quantity_on_hand), 0)::text as total FROM inventory.stock_balances WHERE item_id = $1`,
      [testItem.id]
    );
    const stockAfterSale = Number(stockAfterSaleRes.rows[0].total);
    assert.equal(stockAfterSale, stockBeforeSale - 1);
  });

  await t.test('7. Consumable requisition (return_policy = none auto-completes)', async () => {
    // Create a dedicated consumable product with returnPolicy = 'none'
    const catRes = await pool.query<{ id: string }>('SELECT id FROM inventory.item_categories LIMIT 1');
    const unitRes = await pool.query<{ id: string }>('SELECT id FROM inventory.units LIMIT 1');
    const brandRes = await pool.query<{ id: string }>('SELECT id FROM inventory.brands LIMIT 1');

    const createdProd = await repo.createProduct(testUserId, {
      partName: 'เทปพันสายไฟ 3M (Consumable Test)',
      partNo: `CONS-TEST-${Date.now()}`,
      itemType: 'part',
      returnPolicy: 'none',
      categoryId: catRes.rows[0].id,
      unitId: unitRes.rows[0].id,
      brandId: brandRes.rows[0].id,
      initialStock: 5,
      warehouseId: testWarehouseId,
    });

    const res = await repo.createRequisition({
      warehouseId: testWarehouseId,
      borrowerName: 'ช่างสมหมาย ของสิ้นเปลือง',
      department: 'ช่างเครื่อง',
      reason: 'เบิกใช้หมดทันที',
      performedBy: testUserId,
      items: [
        { itemId: createdProd.id, quantity: 2 },
      ],
    });

    assert.ok(res.requisitionId);
    assert.equal(res.status, 'completed', 'Requisition with all consumable items must auto-complete');

    // Verify it does NOT appear in pending requisitions
    const pending = await repo.getPendingRequisitions('สมหมาย');
    const found = pending.find(p => p.id === res.requisitionId);
    assert.equal(found, undefined, 'Consumable requisition should not appear in pending list');
  });

  await pool.end();
});
