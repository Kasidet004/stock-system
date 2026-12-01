import { z } from 'zod';
import type {
  CreateProductInput,
  PostgresStockRepository,
  ProductSearchFilters,
  StockMovementFilters,
} from '../repositories/stock-repository.js';
import { buildStockCatalogExcel } from '../notifications/excelBuilder.js';

import { UpstreamEmsClient } from './upstream-ems-client.js';

export const createProductSchema = z.object({
  partName: z.string().trim().min(1, 'กรุณาระบุชื่อสินค้า').max(255),
  partNo: z.string().trim().min(1, 'กรุณาระบุรหัสสินค้า').max(100),
  barcode: z.string().trim().max(100).nullable().optional(),
  itemType: z.enum(['part', 'product', 'service', 'tool']).default('part'),
  returnPolicy: z.enum(['full', 'partial', 'none']).optional(),
  companyId: z.uuid('กรุณาเลือกบริษัท').optional(),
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

export const updateProductSchema = z.object({
  partName: z.string().trim().min(1, 'กรุณาระบุชื่อสินค้า').max(255).optional(),
  partNo: z.string().trim().min(1, 'กรุณาระบุรหัสสินค้า').max(100).optional(),
  itemType: z.enum(['part', 'product', 'service', 'tool']).optional(),
  returnPolicy: z.enum(['full', 'partial', 'none']).optional(),
  companyId: z.uuid('กรุณาเลือกบริษัท').optional(),
  categoryId: z.uuid('กรุณาเลือกหมวดหมู่สินค้า').optional(),
  unitId: z.uuid('กรุณาเลือกหน่วยนับ').optional(),
  brandId: z.uuid().nullable().optional(),
  unitCost: z.coerce.number().min(0, 'ต้นทุนต้องไม่ติดลบ').optional(),
  unitSellPrice: z.coerce.number().min(0, 'ราคาขายต้องไม่ติดลบ').optional(),
  reorderPoint: z.coerce.number().min(0, 'จุดสั่งซื้อต้องไม่ติดลบ').nullable().optional(),
  isActive: z.boolean().optional(),
});

export type UpdateProductInputSchema = z.infer<typeof updateProductSchema>;

export const createUnitSchema = z.object({
  name: z.string().trim().min(1, 'กรุณาระบุชื่อหน่วยนับ').max(50),
  abbreviation: z.string().trim().min(1, 'กรุณาระบุตัวย่อหน่วยนับ').max(20),
});

export type CreateUnitInputSchema = z.infer<typeof createUnitSchema>;

/** Validates and bounds product search filters from untrusted HTTP query input. */
export const productSearchSchema = z.object({
  q: z.string().trim().min(1).max(100).optional(),
  companyId: z.uuid().optional(),
  categoryId: z.uuid().optional(),
  brandId: z.uuid().optional(),
  equivalentGroupId: z.uuid().optional(),
  itemType: z.enum(['part', 'product', 'service', 'tool']).optional(),
  stockStatus: z.enum(['all', 'normal', 'low_stock', 'out_of_stock']).optional(),
  status: z.enum(['all', 'active', 'inactive']).optional(),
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

export const createRequisitionItemSchema = z.object({
  itemId: z.string().uuid('กรุณาระบุรหัสสินค้าที่ถูกต้อง'),
  quantity: z.coerce.number().positive('จำนวนที่เบิกต้องมากกว่า 0'),
});

export const createRequisitionSchema = z.object({
  warehouseId: z.string().uuid().optional(),
  borrowerName: z.string().trim().min(1, 'กรุณาระบุชื่อผู้เบิก / ช่าง').max(200),
  department: z.string().trim().max(200).optional(),
  reason: z.string().trim().max(500).optional(),
  expectedReturnDate: z.string().trim().optional(),
  evidencePhotoUrl: z.string().trim().optional(),
  notes: z.string().trim().max(1000).optional(),
  items: z.array(createRequisitionItemSchema).min(1, 'กรุณาระบุรายการสินค้าอย่างน้อย 1 รายการ'),
});

export type CreateRequisitionInputSchema = z.infer<typeof createRequisitionSchema>;

export const returnItemSchema = z.object({
  requisitionItemId: z.string().uuid('กรุณาระบุรายการสินค้าในใบเบิก'),
  quantity: z.coerce.number().min(0, 'จำนวนที่คืนต้องไม่ติดลบ').optional(),
  quantityReturned: z.coerce.number().min(0, 'จำนวนที่คืนต้องไม่ติดลบ').optional(),
  quantityConsumed: z.coerce.number().min(0, 'จำนวนที่ใช้ไปต้องไม่ติดลบ').optional(),
  condition: z.enum(['good', 'damaged', 'lost']).default('good'),
  notes: z.string().trim().max(500).optional(),
}).refine((data) => {
  const ret = data.quantityReturned ?? data.quantity ?? 0;
  const con = data.quantityConsumed ?? 0;
  return ret > 0 || con > 0;
}, {
  message: 'ต้องระบุจำนวนคืนคลัง หรือ จำนวนที่ใช้ไปในงาน อย่างน้อยหนึ่งอย่างมากกว่า 0',
  path: ['quantityReturned'],
});

export const recordReturnSchema = z.object({
  requisitionId: z.string().uuid('กรุณาระบุรหัสใบเบิก'),
  returnerName: z.string().trim().min(1, 'กรุณาระบุชื่อผู้นำส่งคืน').max(200),
  actualReturnDate: z.string().trim().optional(),
  evidencePhotoUrl: z.string().trim().optional(),
  notes: z.string().trim().max(1000).optional(),
  items: z.array(returnItemSchema).min(1, 'กรุณาระบุรายการสินค้าที่คืนอย่างน้อย 1 รายการ'),
});

export type RecordReturnInputSchema = z.infer<typeof recordReturnSchema>;

export const saleItemSchema = z.object({
  itemId: z.string().uuid('กรุณาระบุรหัสสินค้าที่ถูกต้อง'),
  quantity: z.coerce.number().positive('จำนวนที่ขายต้องมากกว่า 0'),
  unitPrice: z.coerce.number().min(0, 'ราคาขายต้องไม่ติดลบ'),
});

export const recordSaleSchema = z.object({
  warehouseId: z.string().uuid().optional(),
  customerName: z.string().trim().min(1, 'กรุณาระบุชื่อลูกค้า').max(255),
  customerPhone: z.string().trim().max(50).optional(),
  customerTaxId: z.string().trim().max(50).optional(),
  customerAddress: z.string().trim().max(500).optional(),
  paymentMethod: z.enum(['cash', 'transfer', 'credit']).default('cash'),
  notes: z.string().trim().max(1000).optional(),
  items: z.array(saleItemSchema).min(1, 'กรุณาระบุรายการสินค้าที่ขายอย่างน้อย 1 รายการ'),
});

export type RecordSaleInputSchema = z.infer<typeof recordSaleSchema>;

/** Coordinates validated stock queries without changing database quantities. */
export class StockService {
  private readonly upstreamClient: UpstreamEmsClient;

  constructor(
    private readonly repository: PostgresStockRepository,
    upstreamClient?: UpstreamEmsClient,
  ) {
    this.upstreamClient = upstreamClient || new UpstreamEmsClient();
  }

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

  async createProduct(creatorId: string, input: CreateProductInputSchema) {
    const product = await this.repository.createProduct(creatorId, input);

    // If Upstream EMS sync is enabled, sync in background (Safe Mode guards this)
    if (this.upstreamClient.isSyncEnabled() && input.companyId) {
      this.upstreamClient.syncCreateItem({
        description: input.partName,
        partCode: input.partNo,
        companyId: input.companyId,
        categoryId: input.categoryId,
        unitId: input.unitId,
        brandId: input.brandId,
        unitPrice: input.unitSellPrice || 0,
        returnPolicy: input.returnPolicy || 'none',
        createdBy: creatorId,
      }).catch((err) => {
        console.warn('Background Upstream EMS Sync Failed:', err);
      });
    }

    return product;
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

  createRequisition(performedBy: string, input: CreateRequisitionInputSchema) {
    return this.repository.createRequisition({
      ...input,
      performedBy,
    });
  }

  getPendingRequisitions(search?: string) {
    return this.repository.getPendingRequisitions(search);
  }

  recordReturn(receivedBy: string, input: RecordReturnInputSchema) {
    return this.repository.recordReturn({
      ...input,
      receivedBy,
    });
  }

  recordSale(soldBy: string, input: RecordSaleInputSchema) {
    return this.repository.recordSale({
      ...input,
      soldBy,
    });
  }

  getProductById(itemId: string) {
    return this.repository.getProductById(itemId);
  }

  async updateProduct(editorId: string, itemId: string, input: UpdateProductInputSchema) {
    const result = await this.repository.updateProduct(editorId, itemId, input);
    if (this.upstreamClient.isSyncEnabled()) {
      void this.upstreamClient.syncUpdateProduct(itemId, result.partNo, {
        description: input.partName !== undefined ? result.partName : undefined,
        unitPrice: input.unitSellPrice !== undefined ? result.unitSellPrice : undefined,
        categoryId: input.categoryId !== undefined ? result.categoryId : undefined,
        unitId: input.unitId !== undefined ? result.unitId : undefined,
        brandId: input.brandId !== undefined ? result.brandId : undefined,
        isActive: input.isActive,
      }).catch((err) => {
        console.warn('Background Upstream EMS Product Update Sync Failed:', err);
      });
    }
    return result;
  }

  createUnit(input: CreateUnitInputSchema) {
    return this.repository.createUnit(input);
  }
}
