import type { ToolDefinition } from '../llm/provider.js';

export const chatbotTools: ToolDefinition[] = [
  {
    name: 'get_stock',
    description: 'ตรวจสอบจำนวนสต็อกคงเหลือของสินค้า โดยระบุรหัสสินค้า (part_no), บาร์โค้ด (barcode) หรือชื่อสินค้า (part_name)',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'รหัสสินค้า บาร์โค้ด หรือชื่อสินค้าที่ต้องการตรวจสอบสต็อก',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'search_products',
    description: 'ค้นหารายการสินค้าในระบบตามคำค้นหา เช่น ชื่อสินค้า หมวดหมู่ หรือยี่ห้อ',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'คำค้นหา เช่น ชื่อสินค้า รหัส หมวดหมู่ หรือยี่ห้อ',
        },
        category: {
          type: 'string',
          description: 'กรองเฉพาะหมวดหมู่ที่ระบุ (ถ้ามี)',
        },
        in_stock_only: {
          type: 'boolean',
          description: 'กรองเฉพาะสินค้าที่มีสต็อกมากกว่า 0 เท่านั้น',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'list_low_stock',
    description: 'แสดงรายการสินค้าที่มีปริมาณคงเหลือต่ำกว่าหรือเท่ากับจุดสั่งซื้อ (Reorder Point)',
    parameters: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          description: 'กรองเฉพาะหมวดหมู่ที่ระบุ (ถ้ามี)',
        },
      },
      required: [],
    },
  },
  {
    name: 'get_equivalent_products',
    description: 'ค้นหารายการสินค้าที่สามารถใช้ทดแทนกันได้ (Equivalent/Interchangeable items) สำหรับสินค้าที่ระบุ',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'รหัสสินค้า บาร์โค้ด หรือชื่อสินค้าต้นทางที่ต้องการค้นหาสินค้าทดแทน',
        },
      },
      required: ['query'],
    },
  },
];
