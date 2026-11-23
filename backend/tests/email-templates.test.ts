import assert from 'node:assert/strict';
import { test } from 'node:test';
import { renderLowStockEmail } from '../src/notifications/templateRenderer.js';

test('renderLowStockEmail renders Thai HTML and plain text templates with items table', () => {
  const context = {
    recipientName: 'สมชาย ใจดี',
    generatedAt: '19 พ.ย. 2569 08:00:00',
    totalItems: 2,
    items: [
      {
        partNo: 'ITEM-101',
        partName: 'น็อตหกเหลี่ยม M6',
        warehouseName: 'คลังสินค้าหลัก',
        quantityOnHand: '15.000',
        reorderPoint: '50.000',
        suggestedReorderQuantity: '35.000',
      },
      {
        partNo: 'ITEM-202',
        partName: 'สายพานไทม์มิ่ง',
        warehouseName: 'คลังสินค้าสาขา 1',
        quantityOnHand: '2.000',
        reorderPoint: '10.000',
        suggestedReorderQuantity: '8.000',
      },
    ],
  };

  const { html, text } = renderLowStockEmail(context);

  // Check HTML
  assert.ok(html.includes('แจ้งเตือนสินค้าสต็อกต่ำกว่าเกณฑ์'));
  assert.ok(html.includes('สมชาย ใจดี'));
  assert.ok(html.includes('19 พ.ย. 2569 08:00:00'));
  assert.ok(html.includes('2 รายการ'));
  assert.ok(html.includes('ITEM-101'));
  assert.ok(html.includes('น็อตหกเหลี่ยม M6'));
  assert.ok(html.includes('15.000'));
  assert.ok(html.includes('50.000'));
  assert.ok(html.includes('35.000'));
  assert.ok(html.includes('ITEM-202'));
  assert.ok(html.includes('ไฟล์แนบ'));

  // Check Plain Text
  assert.ok(text.includes('แจ้งเตือนสินค้าสต็อกต่ำกว่าเกณฑ์'));
  assert.ok(text.includes('สมชาย ใจดี'));
  assert.ok(text.includes('[ITEM-101] น็อตหกเหลี่ยม M6'));
  assert.ok(text.includes('คงเหลือ: 15.000 | จุดสั่งซื้อ: 50.000 | สั่งซื้อขั้นต่ำ: 35.000'));
  assert.ok(text.includes('[ITEM-202] สายพานไทม์มิ่ง'));
});
