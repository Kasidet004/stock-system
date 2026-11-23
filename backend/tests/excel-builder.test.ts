import assert from 'node:assert/strict';
import { test } from 'node:test';
import ExcelJS from 'exceljs';
import {
  buildLowStockExcel,
  sanitizeExcelCellValue,
  type LowStockReportItem,
} from '../src/notifications/excelBuilder.js';

test('sanitizeExcelCellValue escapes formula triggers (=, +, -, @) with a single quote', () => {
  assert.equal(sanitizeExcelCellValue('=1+1'), "'=1+1");
  assert.equal(sanitizeExcelCellValue('+12345'), "'+12345");
  assert.equal(sanitizeExcelCellValue('-SECRET'), "'-SECRET");
  assert.equal(sanitizeExcelCellValue('@SUM(A1:A5)'), "'@SUM(A1:A5)");
  assert.equal(sanitizeExcelCellValue('  =TRIMMED'), "'  =TRIMMED");

  // Safe values must not be modified
  assert.equal(sanitizeExcelCellValue('ITEM-001'), 'ITEM-001');
  assert.equal(sanitizeExcelCellValue('ปกติไม่มีสูตร'), 'ปกติไม่มีสูตร');
  assert.equal(sanitizeExcelCellValue(100), 100);
  assert.equal(sanitizeExcelCellValue(null), null);
  assert.equal(sanitizeExcelCellValue(undefined), undefined);
});

test('buildLowStockExcel generates valid workbook with metadata, headers and sanitized rows', async () => {
  const items: LowStockReportItem[] = [
    {
      partNo: '=DDE-PART',
      partName: 'อันตราย formula test',
      barcode: '+669999999',
      categoryName: '-SPECIAL-CAT',
      brandName: '@BRAND',
      warehouseName: 'คลังสินค้าหลัก',
      quantityOnHand: '2.000',
      reorderPoint: '10.000',
      suggestedReorderQuantity: '8.000',
    },
    {
      partNo: 'SAFE-PART-002',
      partName: 'สินค้าปกติ',
      barcode: '8851234567890',
      categoryName: 'อิเล็กทรอนิกส์',
      brandName: 'BrandX',
      warehouseName: 'คลังสินค้าหลัก',
      quantityOnHand: '0.000',
      reorderPoint: '5.000',
      suggestedReorderQuantity: '5.000',
    },
  ];

  const buffer = await buildLowStockExcel(items, {
    recipientName: '=HACKER Admin',
    generatedAt: new Date('2026-11-19T08:00:00Z'),
  });

  assert.ok(buffer.length > 0);

  // Read back and inspect using ExcelJS
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);

  const worksheet = workbook.getWorksheet('สินค้าใกล้หมด');
  assert.ok(worksheet);

  // Check title and sanitized recipient
  const titleVal = worksheet.getCell('A1').value;
  assert.equal(titleVal, 'รายงานสินค้าสต็อกต่ำกว่าเกณฑ์ (Low Stock Report)');

  const recipientVal = worksheet.getCell('A2').value;
  assert.equal(recipientVal, "ผู้รับ: '=HACKER Admin");

  // Check headers on row 4
  assert.equal(worksheet.getCell('B4').value, 'รหัสสินค้า');
  assert.equal(worksheet.getCell('C4').value, 'ชื่อสินค้า');
  assert.equal(worksheet.getCell('H4').value, 'ยอดคงเหลือ');
  assert.equal(worksheet.getCell('I4').value, 'จุดสั่งซื้อ');
  assert.equal(worksheet.getCell('J4').value, 'ยอดสั่งซื้อขั้นต่ำ');

  // Check sanitized formula injection on row 5
  assert.equal(worksheet.getCell('B5').value, "'=DDE-PART");
  assert.equal(worksheet.getCell('D5').value, "'+669999999");
  assert.equal(worksheet.getCell('E5').value, "'-SPECIAL-CAT");
  assert.equal(worksheet.getCell('F5').value, "'@BRAND");
  assert.equal(worksheet.getCell('H5').value, 2);
  assert.equal(worksheet.getCell('I5').value, 10);
  assert.equal(worksheet.getCell('J5').value, 8);

  // Check normal row 6
  assert.equal(worksheet.getCell('B6').value, 'SAFE-PART-002');
  assert.equal(worksheet.getCell('C6').value, 'สินค้าปกติ');
  assert.equal(worksheet.getCell('H6').value, 0);
  assert.equal(worksheet.getCell('I6').value, 5);
  assert.equal(worksheet.getCell('J6').value, 5);
});
