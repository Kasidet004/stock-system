import { z } from 'zod';
import type {
  CreateProductInput,
  PostgresStockRepository,
  ProductSearchFilters,
  StockMovementFilters,
} from '../repositories/stock-repository.js';
import { buildStockCatalogExcel } from '../notifications/excelBuilder.js';

export const createProductSchema = z.object({
  partName: z.string().trim().min(1, 'กรุณาระบุชื่อสินค้า').max(255),
  partNo: z.string().trim().min(1, 'กรุณาระบุรหัสสินค้า').max(100),
  barcode: z.string().trim().max(100).nullable().optional(),
  itemType: z.enum(['part', 'product', 'service', 'tool']).default('part'),
  categoryId: z.uuid('กรุณาเลือกหมวดหมู่สินค้า'),
  unitId: z.uuid('กรุณาเลือกหน่วยนับ'),
  brandId: z.uuid().nullable().optional(),
  unitCost: z.coerce.number().min(0, 'ต้นทุนต้องไม่ติดลบ').default(0),
  unitSellPrice: z.coerce.number().min(0, 'ราคาขายต้องไม่ติดลบ').default(0),
  reorderPoint: z.coerce.number().min(0, 'จุดสั่งซื้อต้องไม่ติดลบ').nullable().optional(),
  initialStock: z.coerce.number().min(0, 'จำนวนสต็อกต้องไม่ติดลบ').default(0),
  warehouseId: z.uuid().nullable().optional(),
}).refine((data) => {
  if (data.initialStock > 0 && !data.warehouseId) {
    return false;
  }
  return true;
}, {
  message: 'กรุณาเลือกคลังสินค้าสำหรับรับสต็อกตั้งต้น',
  path: ['warehouseId'],
});

export type CreateProductInputSchema = z.infer<typeof createProductSchema>;

/** Validates and bounds product search filters from untrusted HTTP query input. */
export const productSearchSchema = z.object({
  q: z.string().trim().min(1).max(100).optional(),
  categoryId: z.uuid().optional(),
  brandId: z.uuid().optional(),
  equivalentGroupId: z.uuid().optional(),
  itemType: z.enum(['part', 'product', 'service', 'tool']).optional(),
  stockStatus: z.enum(['all', 'normal', 'low_stock', 'out_of_stock']).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(25),
  offset: z.coerce.number().int().min(0).max(10_000).default(0),
}).strict();

export type ProductSearchInput = z.infer<typeof productSearchSchema>;

export const stockMovementQuerySchema = z.object({
  itemId: z.uuid().optional(),
  warehouseId: z.uuid().optional(),
  movementType: z.string().optional(),
  q: z.string().trim().optional(),
  startDate: z.string().trim().optional(),
  endDate: z.string().trim().optional(),
  limit: z.coerce.number().int().min(1).max(500).default(50),
  offset: z.coerce.number().int().min(0).max(10_000).default(0),
}).strict();

export type StockMovementQueryInput = z.infer<typeof stockMovementQuerySchema>;

export const stockIssueSchema = z.object({
  itemId: z.uuid('กรุณาระบุรหัสสินค้า'),
  warehouseId: z.uuid('กรุณาระบุคลังสินค้า'),
  locationId: z.uuid('ตำแหน่งจัดเก็บไม่ถูกต้อง').optional(),
  quantity: z.coerce.number().positive('จำนวนที่เบิกต้องมากกว่า 0'),
  recipientName: z.string().trim().min(1, 'กรุณาระบุชื่อผู้เบิกหรือแผนกที่เบิก').max(200),
  reason: z.string().trim().max(500).optional(),
});

export type StockIssueInputSchema = z.infer<typeof stockIssueSchema>;

export const stockIssueBatchItemSchema = z.object({
  itemId: z.uuid('กรุณาระบุรหัสสินค้า'),
  warehouseId: z.uuid('กรุณาระบุคลังสินค้า').optional(),
  locationId: z.uuid('ตำแหน่งจัดเก็บไม่ถูกต้อง').optional(),
  quantity: z.coerce.number().positive('จำนวนที่เบิกต้องมากกว่า 0'),
  reason: z.string().trim().max(500).optional(),
});

export const stockIssueBatchSchema = z.object({
  recipientName: z.string().trim().min(1, 'กรุณาระบุชื่อผู้เบิกหรือแผนกที่เบิก').max(200),
  warehouseId: z.uuid('กรุณาระบุคลังสินค้าหลัก').optional(),
  reason: z.string().trim().max(500).optional(),
  items: z.array(stockIssueBatchItemSchema).min(1, 'กรุณาระบุรายการสินค้าที่ต้องการเบิกอย่างน้อย 1 รายการ'),
});

export type StockIssueBatchInputSchema = z.infer<typeof stockIssueBatchSchema>;

export const stockReceiptSchema = z.object({
  itemId: z.uuid('กรุณาระบุรหัสสินค้า'),
  warehouseId: z.uuid('กรุณาระบุคลังสินค้า'),
  locationId: z.uuid('ตำแหน่งจัดเก็บไม่ถูกต้อง').optional(),
  quantity: z.coerce.number().positive('จำนวนที่รับเข้าต้องมากกว่า 0'),
  unitCost: z.coerce.number().min(0, 'ต้นทุนต้องไม่ติดลบ').optional(),
  unitSellPrice: z.coerce.number().min(0, 'ราคาขายต้องไม่ติดลบ').optional(),
  poNumber: z.string().trim().max(100).optional(),
  lotNumber: z.string().trim().max(100).optional(),
  supplierName: z.string().trim().max(200).optional(),
  notes: z.string().trim().max(500).optional(),
});

export type StockReceiptInputSchema = z.infer<typeof stockReceiptSchema>;

export const stockReceiptBatchItemSchema = z.object({
  itemId: z.uuid('กรุณาระบุรหัสสินค้า'),
  warehouseId: z.uuid('กรุณาระบุคลังสินค้า').optional(),
  locationId: z.uuid('ตำแหน่งจัดเก็บไม่ถูกต้อง').optional(),
  quantity: z.coerce.number().positive('จำนวนที่รับเข้าต้องมากกว่า 0'),
  unitCost: z.coerce.number().min(0, 'ต้นทุนต้องไม่ติดลบ').optional(),
  unitSellPrice: z.coerce.number().min(0, 'ราคาขายต้องไม่ติดลบ').optional(),
  lotNumber: z.string().trim().max(100).optional(),
  notes: z.string().trim().max(500).optional(),
});

export const stockReceiptBatchSchema = z.object({
  poNumber: z.string().trim().max(100).optional(),
  supplierName: z.string().trim().max(200).optional(),
  warehouseId: z.uuid('กรุณาระบุคลังสินค้าหลัก').optional(),
  notes: z.string().trim().max(500).optional(),
  items: z.array(stockReceiptBatchItemSchema).min(1, 'กรุณาระบุรายการสินค้าที่ต้องการรับเข้าอย่างน้อย 1 รายการ'),
});

export type StockReceiptBatchInputSchema = z.infer<typeof stockReceiptBatchSchema>;

/** Coordinates validated stock queries without changing database quantities. */
export class StockService {
  constructor(private readonly repository: PostgresStockRepository) {}

  searchProducts(filters: ProductSearchInput) {
    const repositoryFilters: ProductSearchFilters = {
      ...filters,
      limit: filters.limit,
      offset: filters.offset,
    };
    return this.repository.searchProducts(repositoryFilters);
  }

  getProductStock(itemId: string) {
    return this.repository.getProductStock(itemId);
  }

  getStockMovements(filters: StockMovementQueryInput) {
    const repositoryFilters: StockMovementFilters = {
      ...filters,
      limit: filters.limit,
      offset: filters.offset,
    };
    return this.repository.getStockMovements(repositoryFilters);
  }

  countStockMovements(filters: StockMovementQueryInput) {
    const repositoryFilters: StockMovementFilters = {
      ...filters,
      limit: filters.limit,
      offset: filters.offset,
    };
    return this.repository.countStockMovements(repositoryFilters);
  }

  getDashboardStats() {
    return this.repository.getDashboardStats();
  }

  async exportStockCatalog(filters: ProductSearchInput, exportedBy: string) {
    const items = await this.repository.searchProducts({
      ...filters,
      limit: 5000,
      offset: 0,
    });
    const now = new Date();
    const buffer = await buildStockCatalogExcel(items, {
      exportedBy,
      generatedAt: now,
    });
    const ymd = now.toISOString().slice(0, 10).replace(/-/g, '');
    const filename = `stock_catalog_cirrus_marine_${ymd}.xlsx`;
    return { buffer, filename };
  }

  getInventoryMetadata() {
    return this.repository.getInventoryMetadata();
  }

  createProduct(creatorId: string, input: CreateProductInputSchema) {
    return this.repository.createProduct(creatorId, input);
  }

  issueStock(performedBy: string, input: StockIssueInputSchema) {
    return this.repository.recordStockIssue({
      ...input,
      performedBy,
    });
  }

  issueStockBatch(performedBy: string, input: StockIssueBatchInputSchema) {
    return this.repository.recordStockIssueBatch({
      ...input,
      performedBy,
    });
  }

  receiveStock(performedBy: string, input: StockReceiptInputSchema) {
    return this.repository.recordStockReceipt({
      ...input,
      performedBy,
    });
  }

  receiveStockBatch(performedBy: string, input: StockReceiptBatchInputSchema) {
    return this.repository.recordStockReceiptBatch({
      ...input,
      performedBy,
    });
  }
}
