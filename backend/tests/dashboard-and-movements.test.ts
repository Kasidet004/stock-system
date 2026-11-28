import test from 'node:test';
import assert from 'node:assert/strict';
import { Pool } from 'pg';
import ExcelJS from 'exceljs';
import { PostgresStockRepository, buildMonthlyMovements } from '../src/repositories/stock-repository.js';
import { buildStockCatalogExcel } from '../src/notifications/excelBuilder.js';
import type { ProductSummary } from '../src/repositories/stock-repository.js';

test('buildMonthlyMovements builds 12 consecutive Bangkok months with accurate aggregation', () => {
  const referenceDate = new Date('2026-11-27T08:00:00Z'); // 2026-11-27 15:00 Asia/Bangkok
  const result = buildMonthlyMovements(
    [
      { month: '2026-11', movement_type: 'receipt', qty: '15.500' },
      { month: '2026-11', movement_type: 'issue', qty: '4.000' },
      { month: '2026-11', movement_type: 'requisition', qty: '2.500' },
      { month: '2026-11', movement_type: 'adjustment', qty: '1.000' },
      { month: '2025-12', movement_type: 'receipt', qty: '10.000' },
    ],
    referenceDate,
    12,
  );

  assert.equal(result.length, 12);
  assert.equal(result[0]?.month, '2025-12');
  assert.equal(result[0]?.receipts, 10);
  assert.equal(result[0]?.label, 'ธ.ค. 68');

  const nov = result[11];
  assert.equal(nov?.month, '2026-11');
  assert.equal(nov?.label, 'พ.ย. 69');
  assert.equal(nov?.receipts, 15.5);
  assert.equal(nov?.issues, 6.5);
  assert.equal(nov?.adjustments, 1);

  const emptyMonth = result[5];
  assert.equal(emptyMonth?.receipts, 0);
  assert.equal(emptyMonth?.issues, 0);
  assert.equal(emptyMonth?.adjustments, 0);
});

test('buildStockCatalogExcel generates valid Excel buffer with formula escaping and styling', async () => {
  const mockItems: ProductSummary[] = [
    {
      id: 'e0000000-0000-4000-8000-000000000008',
      partName: '=SUM(1,2) Test Name',
      partNo: 'PART-001',
      barcode: '1234567890',
      itemType: 'part',
      categoryName: 'Engine Spares',
      brandName: 'Cirrus Marine',
      equivalentGroupId: null,
      unitAbbreviation: 'pcs',
      trackingType: 'none',
      reorderPoint: '10.000',
      quantityOnHand: '15.000',
      quantityReserved: '0.000',
      quantityAvailable: '15.000',
    },
    {
      id: 'e0000000-0000-4000-8000-000000000010',
      partName: 'Low Stock Item',
      partNo: 'PART-002',
      barcode: null,
      itemType: 'part',
      categoryName: null,
      brandName: null,
      equivalentGroupId: null,
      unitAbbreviation: 'pcs',
      trackingType: 'none',
      reorderPoint: '20.000',
      quantityOnHand: '5.000',
      quantityReserved: '0.000',
      quantityAvailable: '5.000',
    },
  ];

  const buffer = await buildStockCatalogExcel(mockItems, {
    exportedBy: 'Admin User',
    generatedAt: new Date('2026-11-19T10:00:00Z'),
  });

  assert.ok(buffer instanceof Buffer);
  assert.ok(buffer.length > 1000);

  const workbook = new ExcelJS.Workbook();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await workbook.xlsx.load(buffer as any);
  const worksheet = workbook.getWorksheet(1);
  assert.ok(worksheet);
  assert.equal(worksheet.name, 'รายการสินค้าและสต็อก');

  // Verify formula injection sanitization on row 5 (first item)
  const partNameCell = worksheet.getCell('C5');
  assert.equal(partNameCell.value, "'=SUM(1,2) Test Name");
});

test('PostgresStockRepository retrieves dashboard stats and stock movements without crashing', async () => {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    return;
  }
  const pool = new Pool({ connectionString: databaseUrl });
  try {
    const repository = new PostgresStockRepository(pool);
    const stats = await repository.getDashboardStats();
    assert.ok(typeof stats.totalItems === 'number');
    assert.ok(typeof stats.pendingAdjustments === 'number');
    assert.ok(typeof stats.lowStockItems === 'number');
    assert.ok(typeof stats.outOfStockItems === 'number');
    assert.ok(Array.isArray(stats.recentMovements));
    assert.ok(Array.isArray(stats.monthlyMovements));
    assert.equal(stats.monthlyMovements.length, 12);

    const movements = await repository.getStockMovements({ limit: 5, offset: 0 });
    assert.ok(Array.isArray(movements));
  } finally {
    await pool.end();
  }
});
