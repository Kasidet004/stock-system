import { randomUUID } from 'node:crypto';
import type { Pool } from 'pg';

export interface InventoryCompanyItem {
  id: string;
  name: string;
  code: string;
  barcodeLetter?: string | null;
}

export interface InventoryCategoryItem {
  id: string;
  name: string;
  code: string;
}

export interface InventoryUnitItem {
  id: string;
  name: string;
  abbreviation: string;
}

export interface InventoryBrandItem {
  id: string;
  name: string;
}

export interface InventoryWarehouseItem {
  id: string;
  name: string;
  code: string;
}

export interface InventorySupplierItem {
  id: string;
  name: string;
  contactName?: string | null;
  phone?: string | null;
  email?: string | null;
}

export interface InventoryMetadata {
  companies: InventoryCompanyItem[];
  categories: InventoryCategoryItem[];
  units: InventoryUnitItem[];
  brands: InventoryBrandItem[];
  warehouses: InventoryWarehouseItem[];
  suppliers?: InventorySupplierItem[];
}

export interface CreateProductInput {
  partName: string;
  partNo: string;
  barcode?: string | null | undefined;
  itemType?: string | undefined;
  returnPolicy?: 'full' | 'partial' | 'none' | undefined;
  companyId?: string | undefined;
  categoryId: string;
  unitId: string;
  brandId?: string | null | undefined;
  unitCost?: number | string | undefined;
  unitSellPrice?: number | string | undefined;
  reorderPoint?: number | string | null | undefined;
  initialStock?: number | string | null | undefined;
  warehouseId?: string | null | undefined;
}

export interface CreateProductResult {
  id: string;
  partName: string;
  partNo: string;
}

export interface RequisitionItemInput {
  itemId: string;
  quantity: number | string;
}

export interface CreateRequisitionInput {
  warehouseId?: string | undefined;
  borrowerName: string;
  department?: string | undefined;
  reason?: string | undefined;
  expectedReturnDate?: string | undefined;
  evidencePhotoUrl?: string | undefined;
  performedBy: string;
  notes?: string | undefined;
  items: RequisitionItemInput[];
}

export interface CreateRequisitionResult {
  requisitionId: string;
  requisitionNo: string;
  borrowerName: string;
  expectedReturnDate?: string | undefined;
  itemsCount: number;
  status?: string;
}

export interface PendingRequisitionItem {
  id: string;
  itemId: string;
  partName: string;
  partNo: string;
  returnPolicy?: string | null;
  quantityIssued: string;
  quantityReturned: string;
  quantityConsumed: string;
  remainingQuantity: string;
  status: string;
}

export interface PendingRequisitionSummary {
  id: string;
  requisitionNo: string;
  borrowerName: string;
  department: string | null;
  reason: string | null;
  expectedReturnDate: string | null;
  isOverdue: boolean;
  daysDiff: number;
  status: string;
  createdAt: string;
  items: PendingRequisitionItem[];
}

export interface ReturnItemInput {
  requisitionItemId: string;
  quantity?: number | string | undefined;
  quantityReturned?: number | string | undefined;
  quantityConsumed?: number | string | undefined;
  condition?: 'good' | 'damaged' | 'lost' | undefined;
  notes?: string | undefined;
}

export interface RecordReturnInput {
  requisitionId: string;
  returnerName: string;
  actualReturnDate?: string | undefined;
  evidencePhotoUrl?: string | undefined;
  receivedBy: string;
  notes?: string | undefined;
  items: ReturnItemInput[];
}

export interface RecordReturnResult {
  returnId: string;
  returnNo: string;
  requisitionId: string;
  requisitionNo: string;
  returnerName: string;
  daysDifference: number;
  isOverdue: boolean;
  daysText: string;
  returnedItemsCount: number;
  requisitionStatus: string;
}

export interface SaleItemInput {
  itemId: string;
  quantity: number | string;
  unitPrice: number | string;
}

export interface RecordSaleInput {
  warehouseId?: string | undefined;
  customerName: string;
  customerPhone?: string | undefined;
  customerTaxId?: string | undefined;
  customerAddress?: string | undefined;
  paymentMethod?: 'cash' | 'transfer' | 'credit' | undefined;
  soldBy: string;
  notes?: string | undefined;
  items: SaleItemInput[];
}

export interface RecordSaleResult {
  saleId: string;
  saleNo: string;
  customerName: string;
  totalAmount: string;
  itemsCount: number;
}

export class StockOperationError extends Error {
  constructor(readonly statusCode: number, message: string) {
    super(message);
    this.name = 'StockOperationError';
  }
}

export interface StockIssueInput {
  itemId: string;
  warehouseId: string;
  locationId?: string | undefined;
  quantity: string | number;
  recipientName: string;
  reason?: string | undefined;
  performedBy: string;
}

export interface StockIssueResult {
  movementId: string;
  itemId: string;
  partName: string;
  warehouseId: string;
  issuedQuantity: string;
  remainingStock: string;
}

export interface StockIssueBatchItemInput {
  itemId: string;
  warehouseId?: string | undefined;
  locationId?: string | undefined;
  quantity: string | number;
  reason?: string | undefined;
}

export interface StockIssueBatchInput {
  recipientName: string;
  warehouseId?: string | undefined;
  reason?: string | undefined;
  performedBy: string;
  items: StockIssueBatchItemInput[];
}

export interface StockIssueBatchItemResult {
  movementId: string;
  itemId: string;
  partName: string;
  partNo: string | null;
  warehouseId: string;
  issuedQuantity: string;
  remainingStock: string;
}

export interface StockIssueBatchResult {
  batchId: string;
  recipientName: string;
  reason?: string | undefined;
  items: StockIssueBatchItemResult[];
  totalItems: number;
}

export interface StockReceiptInput {
  itemId: string;
  warehouseId: string;
  locationId?: string | undefined;
  quantity: string | number;
  unitCost?: string | number | undefined;
  unitSellPrice?: string | number | undefined;
  poNumber?: string | undefined;
  lotNumber?: string | undefined;
  supplierName?: string | undefined;
  notes?: string | undefined;
  performedBy: string;
}

export interface StockReceiptResult {
  movementId: string;
  itemId: string;
  partName: string;
  warehouseId: string;
  receivedQuantity: string;
  newStock: string;
}

export interface StockReceiptBatchItemInput {
  itemId: string;
  warehouseId?: string | undefined;
  locationId?: string | undefined;
  quantity: string | number;
  unitCost?: string | number | undefined;
  unitSellPrice?: string | number | undefined;
  lotNumber?: string | undefined;
  notes?: string | undefined;
}

export interface StockReceiptBatchInput {
  poNumber?: string | undefined;
  supplierName?: string | undefined;
  warehouseId?: string | undefined;
  notes?: string | undefined;
  performedBy: string;
  items: StockReceiptBatchItemInput[];
}

export interface StockReceiptBatchItemResult {
  movementId: string;
  itemId: string;
  partName: string;
  partNo: string | null;
  warehouseId: string;
  receivedQuantity: string;
  newStock: string;
  unitCost?: number | undefined;
  unitSellPrice?: number | undefined;
  lotNumber?: string | undefined;
}

export interface StockReceiptBatchResult {
  batchId: string;
  poNumber?: string | undefined;
  supplierName?: string | undefined;
  notes?: string | undefined;
  items: StockReceiptBatchItemResult[];
  totalItems: number;
}

export interface ProductSearchFilters {
  q?: string | undefined;
  companyId?: string | undefined;
  categoryId?: string | undefined;
  brandId?: string | undefined;
  equivalentGroupId?: string | undefined;
  itemType?: string | undefined;
  stockStatus?: 'all' | 'normal' | 'low_stock' | 'out_of_stock' | undefined;
  status?: 'all' | 'active' | 'inactive' | undefined;
  limit: number;
  offset: number;
}

export interface ProductSummary {
  id: string;
  partName: string;
  partNo: string | null;
  barcode: string | null;
  itemType: string;
  returnPolicy?: string | null;
  companyId?: string | null;
  companyCode?: string | null;
  companyName?: string | null;
  categoryId?: string | null;
  categoryName: string | null;
  brandId?: string | null;
  brandName: string | null;
  equivalentGroupId: string | null;
  unitId?: string | null;
  unitName?: string | null;
  unitAbbreviation: string | null;
  trackingType: string;
  reorderPoint: string | null;
  isActive: boolean;
  quantityOnHand: string;
  quantityReserved: string;
  quantityAvailable: string;
}

export interface UpdateProductInput {
  partName?: string | undefined;
  partNo?: string | undefined;
  itemType?: 'part' | 'product' | 'service' | 'tool' | undefined;
  returnPolicy?: 'full' | 'partial' | 'none' | undefined;
  companyId?: string | undefined;
  categoryId?: string | undefined;
  unitId?: string | undefined;
  brandId?: string | null | undefined;
  unitCost?: number | undefined;
  unitSellPrice?: number | undefined;
  reorderPoint?: number | null | undefined;
  isActive?: boolean | undefined;
}

export interface ProductDetailResult {
  id: string;
  partName: string;
  partNo: string | null;
  barcode: string | null;
  itemType: string;
  returnPolicy: string | null;
  companyId?: string | null;
  companyCode?: string | null;
  companyName?: string | null;
  categoryId: string | null;
  categoryName: string | null;
  brandId: string | null;
  brandName: string | null;
  unitId: string;
  unitName: string;
  unitAbbreviation: string;
  unitCost: number;
  unitSellPrice: number;
  reorderPoint: string | null;
  isActive: boolean;
  quantityOnHand: string;
  quantityReserved: string;
  quantityAvailable: string;
}

export interface UpdateProductResult {
  id: string;
  partName: string;
  partNo: string;
  itemType: string;
  returnPolicy: string;
  categoryId: string;
  unitId: string;
  unitName: string;
  unitAbbreviation: string;
  brandId: string | null;
  unitCost: number;
  unitSellPrice: number;
  reorderPoint: number | null;
  isActive: boolean;
  updatedAt: string;
}

export interface WarehouseStockSummary {
  warehouseId: string;
  warehouseName: string;
  quantityOnHand: string;
  quantityReserved: string;
  quantityAvailable: string;
}

export interface ProductStockDetail {
  itemId: string;
  quantityOnHand: string;
  quantityReserved: string;
  quantityAvailable: string;
  warehouses: WarehouseStockSummary[];
}

export interface StockMovementItem {
  id: string;
  itemId: string;
  partName: string;
  partNo: string | null;
  categoryName?: string | null;
  unitAbbreviation?: string | null;
  warehouseId: string;
  warehouseName: string;
  movementType: string;
  quantity: string;
  runningBalance?: string | null;
  itemTotalRunningBalance?: string | null;
  referenceType: string;
  referenceId: string | null;
  performedBy: string | null;
  performerName: string | null;
  notes: string | null;
  createdAt: Date;
}

export interface StockMovementFilters {
  itemId?: string | undefined;
  warehouseId?: string | undefined;
  movementType?: string | undefined;
  q?: string | undefined;
  startDate?: string | undefined;
  endDate?: string | undefined;
  limit: number;
  offset: number;
}

export interface DailyMovementStat {
  date: string;
  label: string;
  receipts: number;
  issues: number;
  adjustments: number;
}

export interface MonthlyMovementStat {
  month: string; // YYYY-MM
  label: string;
  receipts: number;
  issues: number;
  adjustments: number;
}

export interface TopMovingItemStat {
  id: string;
  partName: string;
  partNo: string | null;
  unitAbbreviation: string | null;
  totalQuantity: number;
  remainingStock: number;
}

export interface WarehouseDistributionStat {
  id: string;
  name: string;
  code: string | null;
  itemCount: number;
  totalQuantity: number;
}

export interface CategoryDistributionStat {
  categoryName: string;
  itemCount: number;
  totalQuantity: number;
}

export interface DashboardStats {
  totalItems: number;
  pendingAdjustments: number;
  lowStockItems: number;
  outOfStockItems: number;
  normalStockItems?: number;
  recentMovements: StockMovementItem[];
  dailyMovements?: DailyMovementStat[];
  monthlyMovements?: MonthlyMovementStat[];
  topFastMovingItems?: TopMovingItemStat[];
  warehouseDistribution?: WarehouseDistributionStat[];
  categoryDistribution?: CategoryDistributionStat[];
}

const THAI_SHORT_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

/** Aggregates raw ledger monthly totals into consecutive Asia/Bangkok months ending at referenceDate. */
export function buildMonthlyMovements(
  rows: Array<{ month: string; movement_type: string; qty: string }>,
  referenceDate = new Date(),
  monthsCount = 12,
): MonthlyMovementStat[] {
  const bangkokYm = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
  }).format(referenceDate);
  const [refYearStr, refMonthStr] = bangkokYm.split('-');
  const refYear = Number(refYearStr);
  const refMonthIndex = Number(refMonthStr) - 1;

  const monthlyMovements: MonthlyMovementStat[] = [];
  for (let offset = monthsCount - 1; offset >= 0; offset--) {
    const totalMonths = refYear * 12 + refMonthIndex - offset;
    const year = Math.floor(totalMonths / 12);
    const monthIndex = ((totalMonths % 12) + 12) % 12;
    const ym = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
    const thaiYearShort = String((year + 543) % 100).padStart(2, '0');
    const label = `${THAI_SHORT_MONTHS[monthIndex]} ${thaiYearShort}`;

    let receipts = 0;
    let issues = 0;
    let adjustments = 0;

    for (const row of rows) {
      if (row.month === ym) {
        const q = Number(row.qty);
        if (row.movement_type === 'receipt') receipts += q;
        else if (row.movement_type === 'issue' || row.movement_type === 'requisition') issues += q;
        else if (row.movement_type === 'adjustment') adjustments += q;
      }
    }

    monthlyMovements.push({
      month: ym,
      label,
      receipts,
      issues,
      adjustments,
    });
  }
  return monthlyMovements;
}

function escapeSearchTerm(value: string): string {
  return `%${value.replaceAll('!', '!!').replaceAll('%', '!%').replaceAll('_', '!_')}%`;
}

/** Reads safe product fields and on-hand summaries from the existing inventory schema. */
export class PostgresStockRepository {
  constructor(private readonly pool: Pool) {}

  async searchProducts(filters: ProductSearchFilters): Promise<ProductSummary[]> {
    const searchPattern = filters.q ? escapeSearchTerm(filters.q) : null;
    const activeFilter = filters.status === 'all' ? null : (filters.status === 'inactive' ? false : true);
    let havingClause = '';
    if (filters.stockStatus === 'low_stock') {
      havingClause = `HAVING COALESCE(SUM(balance.quantity_on_hand - balance.quantity_reserved), 0.000) > 0 
                      AND item.reorder_point IS NOT NULL 
                      AND COALESCE(SUM(balance.quantity_on_hand - balance.quantity_reserved), 0.000) <= item.reorder_point`;
    } else if (filters.stockStatus === 'out_of_stock') {
      havingClause = 'HAVING COALESCE(SUM(balance.quantity_on_hand - balance.quantity_reserved), 0.000) <= 0';
    } else if (filters.stockStatus === 'normal') {
      havingClause = `HAVING COALESCE(SUM(balance.quantity_on_hand - balance.quantity_reserved), 0.000) > 0 
                      AND (item.reorder_point IS NULL OR COALESCE(SUM(balance.quantity_on_hand - balance.quantity_reserved), 0.000) > item.reorder_point)`;
    }

    const result = await this.pool.query<ProductSummary>(
      `WITH matched_groups AS (
         SELECT DISTINCT item.equivalent_group_id
         FROM inventory.items AS item
         LEFT JOIN inventory.item_categories AS category ON category.id = item.category_id
         LEFT JOIN inventory.brands AS brand ON brand.id = item.brand_id
         WHERE ($9::boolean IS NULL OR item.is_active = $9)
           AND $1::text IS NOT NULL
           AND item.equivalent_group_id IS NOT NULL
           AND (item.part_name ILIKE $1 ESCAPE '!'
             OR COALESCE(item.part_no, '') ILIKE $1 ESCAPE '!'
             OR COALESCE(item.barcode, '') ILIKE $1 ESCAPE '!'
             OR COALESCE(category.name, '') ILIKE $1 ESCAPE '!'
             OR COALESCE(brand.name, '') ILIKE $1 ESCAPE '!')
       )
       SELECT item.id,
              item.part_name AS "partName",
              item.part_no AS "partNo",
              item.barcode,
              item.item_type AS "itemType",
              item.return_policy::text AS "returnPolicy",
              item.company_id AS "companyId",
              company.code AS "companyCode",
              company.name AS "companyName",
              item.category_id AS "categoryId",
              category.name AS "categoryName",
              item.brand_id AS "brandId",
              brand.name AS "brandName",
              item.equivalent_group_id AS "equivalentGroupId",
              item.unit_id AS "unitId",
              unit.name AS "unitName",
              unit.abbreviation AS "unitAbbreviation",
              item.tracking_type AS "trackingType",
              item.reorder_point::text AS "reorderPoint",
              item.is_active AS "isActive",
              COALESCE(SUM(balance.quantity_on_hand), 0.000)::text AS "quantityOnHand",
              COALESCE(SUM(balance.quantity_reserved), 0.000)::text AS "quantityReserved",
              COALESCE(SUM(balance.quantity_on_hand - balance.quantity_reserved), 0.000)::text AS "quantityAvailable"
       FROM inventory.items AS item
       LEFT JOIN inventory.companies AS company ON company.id = item.company_id
       LEFT JOIN inventory.item_categories AS category ON category.id = item.category_id
       LEFT JOIN inventory.brands AS brand ON brand.id = item.brand_id
       LEFT JOIN inventory.units AS unit ON unit.id = item.unit_id
       LEFT JOIN inventory.stock_balances AS balance ON balance.item_id = item.id
       WHERE ($9::boolean IS NULL OR item.is_active = $9)
         AND ($2::uuid IS NULL OR item.category_id = $2)
         AND ($3::uuid IS NULL OR item.brand_id = $3)
         AND ($4::uuid IS NULL OR item.equivalent_group_id = $4)
         AND ($5::text IS NULL OR item.item_type = $5)
         AND ($8::uuid IS NULL OR item.company_id = $8)
         AND ($1::text IS NULL
           OR item.part_name ILIKE $1 ESCAPE '!'
           OR COALESCE(item.part_no, '') ILIKE $1 ESCAPE '!'
           OR COALESCE(item.barcode, '') ILIKE $1 ESCAPE '!'
           OR COALESCE(category.name, '') ILIKE $1 ESCAPE '!'
           OR COALESCE(brand.name, '') ILIKE $1 ESCAPE '!'
           OR item.equivalent_group_id IN (SELECT equivalent_group_id FROM matched_groups))
       GROUP BY item.id, item.is_active, item.return_policy, company.code, company.name, category.name, brand.name, unit.abbreviation, unit.name
       ${havingClause}
       ORDER BY item.part_name, item.part_no NULLS LAST, item.id
       LIMIT $6 OFFSET $7`,
      [searchPattern, filters.categoryId ?? null, filters.brandId ?? null,
        filters.equivalentGroupId ?? null, filters.itemType ?? null, filters.limit, filters.offset, filters.companyId ?? null, activeFilter],
    );
    return result.rows;
  }

  async getProductStock(itemId: string): Promise<ProductStockDetail | null> {
    const itemResult = await this.pool.query<{ id: string }>(
      'SELECT id FROM inventory.items WHERE id = $1 AND is_active = true',
      [itemId],
    );
    if (!itemResult.rows[0]) return null;

    const warehousesResult = await this.pool.query<WarehouseStockSummary>(
      `SELECT warehouse.id AS "warehouseId",
              warehouse.name AS "warehouseName",
              COALESCE(SUM(balance.quantity_on_hand), 0.000)::text AS "quantityOnHand",
              COALESCE(SUM(balance.quantity_reserved), 0.000)::text AS "quantityReserved",
              COALESCE(SUM(balance.quantity_on_hand - balance.quantity_reserved), 0.000)::text AS "quantityAvailable"
       FROM inventory.stock_balances AS balance
       JOIN inventory.warehouses AS warehouse ON warehouse.id = balance.warehouse_id
       WHERE balance.item_id = $1
       GROUP BY warehouse.id, warehouse.name
       ORDER BY warehouse.name, warehouse.id`,
      [itemId],
    );
    const totalResult = await this.pool.query<{
      quantityOnHand: string;
      quantityReserved: string;
      quantityAvailable: string;
    }>(
      `SELECT COALESCE(SUM(quantity_on_hand), 0.000)::text AS "quantityOnHand",
              COALESCE(SUM(quantity_reserved), 0.000)::text AS "quantityReserved",
              COALESCE(SUM(quantity_on_hand - quantity_reserved), 0.000)::text AS "quantityAvailable"
       FROM inventory.stock_balances WHERE item_id = $1`,
      [itemId],
    );
    const totals = totalResult.rows[0];
    if (!totals) return null;

    return {
      itemId,
      ...totals,
      warehouses: warehousesResult.rows,
    };
  }

  async getStockMovements(filters: StockMovementFilters): Promise<StockMovementItem[]> {
    const searchPattern = filters.q ? escapeSearchTerm(filters.q) : null;
    const movementType = filters.movementType && filters.movementType !== 'all' ? filters.movementType : null;
    const startDate = filters.startDate ? new Date(filters.startDate).toISOString() : null;
    const endDate = filters.endDate ? new Date(filters.endDate).toISOString() : null;

    const result = await this.pool.query<StockMovementItem>(
      `WITH movement_history AS (
         SELECT ledger.id,
                COALESCE(ledger.item_id, ledger.part_id) AS "itemId",
                item.part_name AS "partName",
                item.part_no AS "partNo",
                category.name AS "categoryName",
                unit.abbreviation AS "unitAbbreviation",
                COALESCE(ledger.warehouse_id, default_wh.id) AS "warehouseId",
                COALESCE(warehouse.name, default_wh.name) AS "warehouseName",
                ledger.movement_type::text AS "movementType",
                ledger.quantity::text AS "quantity",
                SUM(ledger.quantity) OVER (
                  PARTITION BY COALESCE(ledger.item_id, ledger.part_id), COALESCE(ledger.warehouse_id, default_wh.id)
                  ORDER BY ledger.created_at ASC, ledger.id ASC
                )::text AS "runningBalance",
                SUM(ledger.quantity) OVER (
                  PARTITION BY COALESCE(ledger.item_id, ledger.part_id)
                  ORDER BY ledger.created_at ASC, ledger.id ASC
                )::text AS "itemTotalRunningBalance",
                ledger.reference_type::text AS "referenceType",
                ledger.reference_id AS "referenceId",
                COALESCE(ledger.performed_by, ledger.actor) AS "performedBy",
                COALESCE(u.name, 'ระบบ') AS "performerName",
                ledger.notes,
                ledger.created_at AS "createdAt"
         FROM inventory.stock_ledger AS ledger
         CROSS JOIN (
           SELECT id, name FROM inventory.warehouses ORDER BY is_default DESC, created_at LIMIT 1
         ) AS default_wh
         JOIN inventory.items AS item ON item.id = COALESCE(ledger.item_id, ledger.part_id)
         LEFT JOIN inventory.item_categories AS category ON category.id = item.category_id
         LEFT JOIN inventory.units AS unit ON unit.id = item.unit_id
         LEFT JOIN inventory.warehouses AS warehouse ON warehouse.id = ledger.warehouse_id
         LEFT JOIN core.users AS u ON u.id = COALESCE(ledger.performed_by, ledger.actor)
       )
       SELECT *
       FROM movement_history
       WHERE ($1::uuid IS NULL OR "itemId" = $1)
         AND ($2::uuid IS NULL OR "warehouseId" = $2)
         AND ($3::text IS NULL
            OR "movementType" = $3
            OR ($3 = 'issue' AND "movementType" IN ('issue', 'requisition'))
            OR ($3 = 'requisition' AND "movementType" IN ('issue', 'requisition')))
         AND ($4::text IS NULL
           OR "partName" ILIKE $4 ESCAPE '!'
           OR COALESCE("partNo", '') ILIKE $4 ESCAPE '!'
           OR COALESCE(notes, '') ILIKE $4 ESCAPE '!'
           OR COALESCE("performerName", '') ILIKE $4 ESCAPE '!')
         AND ($5::timestamptz IS NULL OR "createdAt" >= $5)
         AND ($6::timestamptz IS NULL OR "createdAt" <= $6)
       ORDER BY "createdAt" DESC, id DESC
       LIMIT $7 OFFSET $8`,
      [
        filters.itemId ?? null,
        filters.warehouseId ?? null,
        movementType,
        searchPattern,
        startDate,
        endDate,
        filters.limit,
        filters.offset,
      ],
    );
    return result.rows;
  }

  async countStockMovements(filters: StockMovementFilters): Promise<number> {
    const searchPattern = filters.q ? escapeSearchTerm(filters.q) : null;
    const movementType = filters.movementType && filters.movementType !== 'all' ? filters.movementType : null;
    const startDate = filters.startDate ? new Date(filters.startDate).toISOString() : null;
    const endDate = filters.endDate ? new Date(filters.endDate).toISOString() : null;

    const result = await this.pool.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count
       FROM inventory.stock_ledger AS ledger
       CROSS JOIN (
         SELECT id, name FROM inventory.warehouses ORDER BY is_default DESC, created_at LIMIT 1
       ) AS default_wh
       JOIN inventory.items AS item ON item.id = COALESCE(ledger.item_id, ledger.part_id)
       LEFT JOIN inventory.warehouses AS warehouse ON warehouse.id = ledger.warehouse_id
       LEFT JOIN core.users AS u ON u.id = COALESCE(ledger.performed_by, ledger.actor)
       WHERE ($1::uuid IS NULL OR COALESCE(ledger.item_id, ledger.part_id) = $1)
         AND ($2::uuid IS NULL OR COALESCE(ledger.warehouse_id, default_wh.id) = $2)
         AND ($3::text IS NULL
           OR ledger.movement_type::text = $3
           OR ($3 = 'issue' AND ledger.movement_type::text IN ('issue', 'requisition'))
           OR ($3 = 'requisition' AND ledger.movement_type::text IN ('issue', 'requisition')))
         AND ($4::text IS NULL
           OR item.part_name ILIKE $4 ESCAPE '!'
           OR COALESCE(item.part_no, '') ILIKE $4 ESCAPE '!'
           OR COALESCE(ledger.notes, '') ILIKE $4 ESCAPE '!'
           OR COALESCE(u.name, '') ILIKE $4 ESCAPE '!')
         AND ($5::timestamptz IS NULL OR ledger.created_at >= $5)
         AND ($6::timestamptz IS NULL OR ledger.created_at <= $6)`,
      [
        filters.itemId ?? null,
        filters.warehouseId ?? null,
        movementType,
        searchPattern,
        startDate,
        endDate,
      ],
    );
    return Number(result.rows[0]?.count ?? 0);
  }

  async getDashboardStats(): Promise<DashboardStats> {
    const countsResult = await this.pool.query<{
      totalItems: number;
      pendingAdjustments: number;
      lowStockItems: number;
      outOfStockItems: number;
      normalStockItems: number;
    }>(
      `SELECT 
        (SELECT COUNT(*)::int FROM inventory.items WHERE is_active = true) AS "totalItems",
        (SELECT COUNT(*)::int FROM inventory.stock_adjustments WHERE status = 'draft') AS "pendingAdjustments",
        (SELECT COUNT(*)::int FROM (
           SELECT item.id
           FROM inventory.items item
           LEFT JOIN inventory.stock_balances b ON b.item_id = item.id
           WHERE item.is_active = true AND item.reorder_point IS NOT NULL
           GROUP BY item.id, item.reorder_point
           HAVING COALESCE(SUM(b.quantity_on_hand), 0) > 0 
              AND COALESCE(SUM(b.quantity_on_hand), 0) <= item.reorder_point
        ) t) AS "lowStockItems",
        (SELECT COUNT(*)::int FROM (
           SELECT item.id
           FROM inventory.items item
           LEFT JOIN inventory.stock_balances b ON b.item_id = item.id
           WHERE item.is_active = true
           GROUP BY item.id
           HAVING COALESCE(SUM(b.quantity_on_hand), 0) <= 0
        ) t) AS "outOfStockItems",
        (SELECT COUNT(*)::int FROM (
           SELECT item.id
           FROM inventory.items item
           LEFT JOIN inventory.stock_balances b ON b.item_id = item.id
           WHERE item.is_active = true
           GROUP BY item.id, item.reorder_point
           HAVING COALESCE(SUM(b.quantity_on_hand), 0) > 0
              AND (item.reorder_point IS NULL OR COALESCE(SUM(b.quantity_on_hand), 0) > item.reorder_point)
        ) t) AS "normalStockItems"`
    );
    const counts = countsResult.rows[0] ?? {
      totalItems: 0,
      pendingAdjustments: 0,
      lowStockItems: 0,
      outOfStockItems: 0,
      normalStockItems: 0,
    };

    // 1. Daily movements for past 7 days
    const dailyRes = await this.pool.query<{
      day: string;
      movement_type: string;
      qty: string;
    }>(
      `SELECT 
         to_char(created_at AT TIME ZONE 'Asia/Bangkok', 'YYYY-MM-DD') AS day,
         movement_type,
         SUM(ABS(quantity))::numeric(12,3)::text AS qty
       FROM inventory.stock_ledger
       WHERE created_at >= (NOW() AT TIME ZONE 'Asia/Bangkok' - INTERVAL '6 days')::date
       GROUP BY to_char(created_at AT TIME ZONE 'Asia/Bangkok', 'YYYY-MM-DD'), movement_type
       ORDER BY day ASC`
    );

    const thaiDays = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
    const now = new Date();
    const dailyMovements: DailyMovementStat[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86400000);
      const ymd = d.toISOString().slice(0, 10);
      const dayName = thaiDays[d.getDay()] + ' ' + d.getDate();

      let receipts = 0;
      let issues = 0;
      let adjustments = 0;

      for (const row of dailyRes.rows) {
        if (row.day === ymd) {
          const q = Number(row.qty);
          if (row.movement_type === 'receipt') receipts += q;
          else if (row.movement_type === 'issue' || row.movement_type === 'requisition') issues += q;
          else if (row.movement_type === 'adjustment') adjustments += q;
        }
      }

      dailyMovements.push({
        date: ymd,
        label: i === 0 ? `วันนี้ (${dayName})` : dayName,
        receipts,
        issues,
        adjustments,
      });
    }

    // 1b. Monthly Movements (last 12 months in Asia/Bangkok)
    const monthlyRes = await this.pool.query<{ month: string; movement_type: string; qty: string }>(
      `SELECT
         to_char(created_at AT TIME ZONE 'Asia/Bangkok', 'YYYY-MM') AS month,
         movement_type::text AS movement_type,
         SUM(ABS(quantity))::numeric(12,3)::text AS qty
       FROM inventory.stock_ledger
       WHERE (created_at AT TIME ZONE 'Asia/Bangkok') >= (date_trunc('month', NOW() AT TIME ZONE 'Asia/Bangkok') - INTERVAL '11 months')
       GROUP BY to_char(created_at AT TIME ZONE 'Asia/Bangkok', 'YYYY-MM'), movement_type
       ORDER BY month ASC`,
    );
    const monthlyMovements = buildMonthlyMovements(monthlyRes.rows, now, 12);

    // 2. Top Fast-Moving Items
    const topItemsRes = await this.pool.query<{
      id: string;
      partName: string;
      partNo: string | null;
      unitAbbreviation: string | null;
      totalQuantity: string;
      remainingStock: string;
    }>(
      `SELECT 
         item.id,
         item.part_name AS "partName",
         item.part_no AS "partNo",
         u.abbreviation AS "unitAbbreviation",
         COALESCE(SUM(ABS(l.quantity)), 0)::numeric(12,3)::text AS "totalQuantity",
         COALESCE(b.total_on_hand, 0)::numeric(12,3)::text AS "remainingStock"
       FROM inventory.items item
       JOIN inventory.stock_ledger l ON l.item_id = item.id
       LEFT JOIN inventory.units u ON u.id = item.unit_id
       LEFT JOIN (
         SELECT item_id, SUM(quantity_on_hand - quantity_reserved) AS total_on_hand
         FROM inventory.stock_balances
         GROUP BY item_id
       ) b ON b.item_id = item.id
       WHERE item.is_active = true
       GROUP BY item.id, item.part_name, item.part_no, u.abbreviation, b.total_on_hand
       ORDER BY SUM(ABS(l.quantity)) DESC
       LIMIT 5`
    );
    const topFastMovingItems: TopMovingItemStat[] = topItemsRes.rows.map((r) => ({
      id: r.id,
      partName: r.partName,
      partNo: r.partNo,
      unitAbbreviation: r.unitAbbreviation,
      totalQuantity: Number(r.totalQuantity),
      remainingStock: Number(r.remainingStock),
    }));

    // 3. Warehouse Distribution
    const warehouseRes = await this.pool.query<{
      id: string;
      name: string;
      code: string | null;
      itemCount: number;
      totalQuantity: string;
    }>(
      `SELECT 
         w.id,
         w.name,
         w.code,
         COUNT(DISTINCT b.item_id)::int AS "itemCount",
         COALESCE(SUM(b.quantity_on_hand), 0)::numeric(12,3)::text AS "totalQuantity"
       FROM inventory.warehouses w
       LEFT JOIN inventory.stock_balances b ON b.warehouse_id = w.id
       WHERE w.status = 'active' OR w.status IS NULL
       GROUP BY w.id, w.name, w.code
       ORDER BY SUM(b.quantity_on_hand) DESC NULLS LAST`
    );
    const warehouseDistribution: WarehouseDistributionStat[] = warehouseRes.rows.map((r) => ({
      id: r.id,
      name: r.name,
      code: r.code,
      itemCount: r.itemCount,
      totalQuantity: Number(r.totalQuantity),
    }));

    // 4. Category Distribution
    const categoryRes = await this.pool.query<{
      categoryName: string;
      itemCount: number;
      totalQuantity: string;
    }>(
      `SELECT 
         COALESCE(c.name, 'ไม่ระบุหมวดหมู่') AS "categoryName",
         COUNT(i.id)::int AS "itemCount",
         COALESCE(SUM(b.quantity_on_hand), 0)::numeric(12,3)::text AS "totalQuantity"
       FROM inventory.items i
       LEFT JOIN inventory.item_categories c ON c.id = i.category_id
       LEFT JOIN inventory.stock_balances b ON b.item_id = i.id
       WHERE i.is_active = true
       GROUP BY c.name
       ORDER BY COUNT(i.id) DESC, SUM(b.quantity_on_hand) DESC
       LIMIT 6`
    );
    const categoryDistribution: CategoryDistributionStat[] = categoryRes.rows.map((r) => ({
      categoryName: r.categoryName,
      itemCount: r.itemCount,
      totalQuantity: Number(r.totalQuantity),
    }));

    const recentMovements = await this.getStockMovements({ limit: 10, offset: 0 });

    return {
      ...counts,
      recentMovements,
      dailyMovements,
      monthlyMovements,
      topFastMovingItems,
      warehouseDistribution,
      categoryDistribution,
    };
  }

  async getInventoryMetadata(): Promise<InventoryMetadata> {
    const [companies, cats, units, brands, warehouses, suppliers] = await Promise.all([
      this.pool.query<InventoryCompanyItem>(
        'SELECT id, name, code, barcode_letter AS "barcodeLetter" FROM inventory.companies WHERE is_active = true ORDER BY code ASC',
      ),
      this.pool.query<InventoryCategoryItem>(
        'SELECT id, name, code FROM inventory.item_categories ORDER BY name ASC',
      ),
      this.pool.query<InventoryUnitItem>(
        'SELECT id, name, abbreviation FROM inventory.units ORDER BY name ASC',
      ),
      this.pool.query<InventoryBrandItem>(
        'SELECT id, name FROM inventory.brands ORDER BY name ASC',
      ),
      this.pool.query<InventoryWarehouseItem>(
        'SELECT id, name, code FROM inventory.warehouses WHERE status = \'active\' OR status IS NULL ORDER BY name ASC',
      ),
      this.pool.query<InventorySupplierItem>(
        'SELECT id, name, contact_name AS "contactName", phone, email FROM procurement.suppliers WHERE status = \'active\' OR status IS NULL ORDER BY name ASC',
      ).catch(() => ({ rows: [] as InventorySupplierItem[] })),
    ]);
    return {
      companies: companies.rows,
      categories: cats.rows,
      units: units.rows,
      brands: brands.rows,
      warehouses: warehouses.rows,
      suppliers: suppliers.rows,
    };
  }

  async createProduct(creatorId: string, input: CreateProductInput): Promise<CreateProductResult> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      // Resolve company
      let companyId = input.companyId;
      if (!companyId) {
        // Fallback to default company (CM / Cirrus Marine if available, otherwise first company)
        const companyRes = await client.query<{ id: string }>(
          "SELECT id FROM inventory.companies ORDER BY CASE WHEN code = 'CM' THEN 0 ELSE 1 END, code ASC LIMIT 1",
        );
        companyId = companyRes.rows[0]?.id;
      }
      if (!companyId) {
        throw new Error('ไม่พบข้อมูลบริษัทในระบบ (inventory.companies)');
      }

      const itemId = randomUUID();
      const partName = input.partName.trim();
      const partNo = input.partNo.trim();
      const barcode = input.barcode ? input.barcode.trim() : null;
      const itemType = input.itemType || 'part';
      const returnPolicy = input.returnPolicy || (itemType === 'tool' ? 'full' : 'none');
      const unitCost = input.unitCost !== undefined && input.unitCost !== null ? Number(input.unitCost) : 0;
      const unitSellPrice = input.unitSellPrice !== undefined && input.unitSellPrice !== null ? Number(input.unitSellPrice) : 0;
      const reorderPoint = input.reorderPoint !== undefined && input.reorderPoint !== null && input.reorderPoint !== '' ? Number(input.reorderPoint) : null;
      const initialStock = input.initialStock !== undefined && input.initialStock !== null ? Number(input.initialStock) : 0;

      await client.query(
        `INSERT INTO inventory.items
          (id, part_name, part_no, part_code, barcode, item_type, return_policy, unit_cost, unit_sell_price,
           reorder_point, company_id, unit_id, category_id, brand_id, created_by, is_active)
         VALUES ($1, $2, $3, $3, $4, $5, $6::inventory.return_policy, $7, $8, $9, $10, $11, $12, $13, $14, true)`,
        [
          itemId,
          partName,
          partNo,
          barcode,
          itemType,
          returnPolicy,
          unitCost,
          unitSellPrice,
          reorderPoint,
          companyId,
          input.unitId,
          input.categoryId,
          input.brandId || null,
          creatorId,
        ],
      );

      if (initialStock > 0 && input.warehouseId) {
        const locRes = await client.query<{ id: string }>(
          `SELECT id FROM inventory.warehouse_locations
           WHERE warehouse_id = $1 AND is_default = true LIMIT 1`,
          [input.warehouseId],
        );
        let locationId = locRes.rows[0]?.id;
        if (!locationId) {
          const anyLoc = await client.query<{ id: string }>(
            `SELECT id FROM inventory.warehouse_locations
             WHERE warehouse_id = $1 LIMIT 1`,
            [input.warehouseId],
          );
          locationId = anyLoc.rows[0]?.id;
        }
        if (!locationId) {
          throw new Error('ไม่พบตำแหน่งจัดเก็บ (location) สำหรับคลังสินค้าที่เลือก');
        }

        const movementId = randomUUID();
        await client.query(
          `SELECT stock_app.record_stock_movement($1, $2, $3, $4, 'receipt'::inventory.movement_type, $5, $6, 'manual'::inventory.movement_reference_type, $7, 'Initial Stock / ยอดยกมารับเข้าเริ่มต้น')`,
          [
            movementId,
            itemId,
            input.warehouseId,
            locationId,
            initialStock,
            unitCost,
            creatorId,
          ],
        );
      }

      await client.query('COMMIT');
      return { id: itemId, partName, partNo };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async getProductById(itemId: string): Promise<ProductDetailResult | null> {
    const res = await this.pool.query<ProductDetailResult>(
      `SELECT item.id,
              item.part_name AS "partName",
              item.part_no AS "partNo",
              item.barcode,
              item.item_type AS "itemType",
              item.return_policy::text AS "returnPolicy",
              item.company_id AS "companyId",
              company.code AS "companyCode",
              company.name AS "companyName",
              item.category_id AS "categoryId",
              category.name AS "categoryName",
              item.brand_id AS "brandId",
              brand.name AS "brandName",
              item.unit_id AS "unitId",
              unit.name AS "unitName",
              unit.abbreviation AS "unitAbbreviation",
              item.unit_cost::float AS "unitCost",
              item.unit_sell_price::float AS "unitSellPrice",
              item.reorder_point::text AS "reorderPoint",
              item.is_active AS "isActive",
              COALESCE(SUM(balance.quantity_on_hand), 0.000)::text AS "quantityOnHand",
              COALESCE(SUM(balance.quantity_reserved), 0.000)::text AS "quantityReserved",
              COALESCE(SUM(balance.quantity_on_hand - balance.quantity_reserved), 0.000)::text AS "quantityAvailable"
       FROM inventory.items item
       LEFT JOIN inventory.companies company ON company.id = item.company_id
       LEFT JOIN inventory.item_categories category ON category.id = item.category_id
       LEFT JOIN inventory.brands brand ON brand.id = item.brand_id
       LEFT JOIN inventory.units unit ON unit.id = item.unit_id
       LEFT JOIN inventory.stock_balances balance ON balance.item_id = item.id
       WHERE item.id = $1
       GROUP BY item.id, item.return_policy, company.code, company.name, category.name, brand.name, unit.id, unit.name, unit.abbreviation`,
      [itemId],
    );
    return res.rows[0] || null;
  }

  async updateProduct(editorId: string, itemId: string, input: UpdateProductInput): Promise<UpdateProductResult> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Check existing item
      const itemRes = await client.query<{ id: string; part_no: string; is_active: boolean }>(
        'SELECT id, part_no, is_active FROM inventory.items WHERE id = $1 FOR UPDATE',
        [itemId],
      );
      const existing = itemRes.rows[0];
      if (!existing) {
        throw new StockOperationError(404, 'ไม่พบสินค้าที่ต้องการแก้ไข');
      }

      // 2. If partNo is being changed, check unique conflict
      if (input.partNo && input.partNo.trim() !== existing.part_no) {
        const conflictRes = await client.query<{ id: string }>(
          'SELECT id FROM inventory.items WHERE part_no = $1 AND id != $2 LIMIT 1',
          [input.partNo.trim(), itemId],
        );
        if (conflictRes.rows.length > 0) {
          throw new StockOperationError(409, `รหัสสินค้า ${input.partNo} มีอยู่ในระบบแล้ว`);
        }
      }

      // 3. If unitId is provided, verify it exists in inventory.units
      if (input.unitId) {
        const unitRes = await client.query<{ id: string }>(
          'SELECT id FROM inventory.units WHERE id = $1',
          [input.unitId],
        );
        if (unitRes.rows.length === 0) {
          throw new StockOperationError(400, 'ไม่พบหน่วยนับที่ระบุในระบบ');
        }
      }

      // 4. If categoryId is provided, verify it exists
      if (input.categoryId) {
        const catRes = await client.query<{ id: string }>(
          'SELECT id FROM inventory.item_categories WHERE id = $1',
          [input.categoryId],
        );
        if (catRes.rows.length === 0) {
          throw new StockOperationError(400, 'ไม่พบหมวดหมู่สินค้าที่ระบุ');
        }
      }

      // 5. If companyId is provided, verify it exists
      if (input.companyId) {
        const compRes = await client.query<{ id: string }>(
          'SELECT id FROM inventory.companies WHERE id = $1',
          [input.companyId],
        );
        if (compRes.rows.length === 0) {
          throw new StockOperationError(400, 'ไม่พบข้อมูลบริษัทที่ระบุ');
        }
      }

      // Build dynamic update
      const updates: string[] = ['updated_at = NOW()'];
      const values: unknown[] = [itemId];
      let pIdx = 2;

      if (input.companyId !== undefined) {
        updates.push(`company_id = $${pIdx++}`);
        values.push(input.companyId);
      }

      if (input.partName !== undefined) {
        updates.push(`part_name = $${pIdx}`);
        updates.push(`description = $${pIdx++}`);
        values.push(input.partName.trim());
      }
      if (input.partNo !== undefined) {
        updates.push(`part_no = $${pIdx}`);
        updates.push(`part_code = $${pIdx++}`);
        values.push(input.partNo.trim());
      }
      if (input.itemType !== undefined) {
        updates.push(`item_type = $${pIdx++}`);
        values.push(input.itemType);
      }
      if (input.returnPolicy !== undefined) {
        updates.push(`return_policy = $${pIdx++}::inventory.return_policy`);
        values.push(input.returnPolicy);
      }
      if (input.unitId !== undefined) {
        updates.push(`unit_id = $${pIdx++}`);
        values.push(input.unitId);
      }
      if (input.categoryId !== undefined) {
        updates.push(`category_id = $${pIdx++}`);
        values.push(input.categoryId);
      }
      if (input.brandId !== undefined) {
        updates.push(`brand_id = $${pIdx++}`);
        values.push(input.brandId);
      }
      if (input.unitCost !== undefined) {
        updates.push(`unit_cost = $${pIdx++}`);
        values.push(input.unitCost);
      }
      if (input.unitSellPrice !== undefined) {
        updates.push(`unit_sell_price = $${pIdx}`);
        updates.push(`unit_price = $${pIdx++}`);
        values.push(input.unitSellPrice);
      }
      if (input.reorderPoint !== undefined) {
        updates.push(`reorder_point = $${pIdx++}`);
        values.push(input.reorderPoint);
      }
      if (input.isActive !== undefined) {
        updates.push(`is_active = $${pIdx++}`);
        values.push(input.isActive);
      }

      const updateSql = `
        UPDATE inventory.items
        SET ${updates.join(', ')}
        WHERE id = $1
        RETURNING id, part_name, part_no, item_type, return_policy::text AS return_policy,
                  category_id, unit_id, brand_id, unit_cost::float AS unit_cost,
                  unit_sell_price::float AS unit_sell_price, reorder_point::float AS reorder_point,
                  is_active, updated_at
      `;
      const updateRes = await client.query(updateSql, values);
      const updatedRow = updateRes.rows[0];

      // Fetch unit & category info
      const unitInfo = await client.query<{ name: string; abbreviation: string }>(
        'SELECT name, abbreviation FROM inventory.units WHERE id = $1',
        [updatedRow.unit_id],
      );

      // Audit log
      await client.query(
        `INSERT INTO core.audit_logs (actor_user_id, action, entity_type, entity_id, description, severity)
         VALUES ($1, 'stock.item.update', 'items', $2, $3, 'info'::core.audit_severity)`,
        [editorId, itemId, `แก้ไขข้อมูลพัสดุ ${updatedRow.part_name} (${updatedRow.part_no})`],
      );

      await client.query('COMMIT');

      return {
        id: updatedRow.id,
        partName: updatedRow.part_name,
        partNo: updatedRow.part_no,
        itemType: updatedRow.item_type,
        returnPolicy: updatedRow.return_policy,
        categoryId: updatedRow.category_id,
        unitId: updatedRow.unit_id,
        unitName: unitInfo.rows[0]?.name || '',
        unitAbbreviation: unitInfo.rows[0]?.abbreviation || '',
        brandId: updatedRow.brand_id,
        unitCost: updatedRow.unit_cost,
        unitSellPrice: updatedRow.unit_sell_price,
        reorderPoint: updatedRow.reorder_point,
        isActive: updatedRow.is_active,
        updatedAt: updatedRow.updated_at.toISOString(),
      };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async createUnit(input: { name: string; abbreviation: string }): Promise<InventoryUnitItem> {
    const name = input.name.trim();
    const abbreviation = input.abbreviation.trim();
    const existing = await this.pool.query<InventoryUnitItem>(
      'SELECT id, name, abbreviation FROM inventory.units WHERE LOWER(name) = LOWER($1) LIMIT 1',
      [name],
    );
    if (existing.rows[0]) {
      return existing.rows[0];
    }
    const res = await this.pool.query<InventoryUnitItem>(
      `INSERT INTO inventory.units (id, name, abbreviation, is_active)
       VALUES (gen_random_uuid(), $1, $2, true)
       RETURNING id, name, abbreviation`,
      [name, abbreviation],
    );
    const created = res.rows[0];
    if (!created) {
      throw new StockOperationError(500, 'ไม่สามารถสร้างหน่วยนับใหม่ได้');
    }
    return created;
  }

  async recordStockIssueBatch(input: StockIssueBatchInput): Promise<StockIssueBatchResult> {
    if (!input.items || input.items.length === 0) {
      throw new StockOperationError(400, 'กรุณาระบุรายการสินค้าที่ต้องการเบิกอย่างน้อย 1 รายการ');
    }

    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const results: StockIssueBatchItemResult[] = [];
      const batchId = randomUUID();

      for (const itemInput of input.items) {
        const warehouseId = itemInput.warehouseId || input.warehouseId;
        if (!warehouseId) {
          throw new StockOperationError(400, 'กรุณาระบุคลังสินค้าที่ต้องการเบิก');
        }

        const quantityNum = Number(itemInput.quantity);
        if (isNaN(quantityNum) || quantityNum <= 0) {
          throw new StockOperationError(400, 'จำนวนที่เบิกต้องเป็นตัวเลขมากกว่า 0');
        }

        const itemRes = await client.query<{ part_name: string; part_no: string | null; is_active: boolean }>(
          `SELECT part_name, part_no, is_active FROM inventory.items WHERE id = $1`,
          [itemInput.itemId],
        );
        const item = itemRes.rows[0];
        if (!item || !item.is_active) {
          throw new StockOperationError(404, `ไม่พบสินค้าที่เปิดใช้งาน (ID: ${itemInput.itemId})`);
        }

        const balRes = await client.query<{ onHand: string; reserved: string }>(
          `SELECT COALESCE(SUM(quantity_on_hand), 0)::text AS "onHand",
                  COALESCE(SUM(quantity_reserved), 0)::text AS "reserved"
           FROM inventory.stock_balances
           WHERE item_id = $1 AND warehouse_id = $2`,
          [itemInput.itemId, warehouseId],
        );
        const onHand = Number(balRes.rows[0]?.onHand ?? '0');
        const reserved = Number(balRes.rows[0]?.reserved ?? '0');
        const available = onHand - reserved;

        if (available < quantityNum) {
          throw new StockOperationError(
            400,
            `สินค้า "${item.part_name}" ในคลังมีไม่พอเบิก (คงเหลือ ${available.toFixed(3)}, ต้องการเบิก ${quantityNum.toFixed(3)})`,
          );
        }

        let locationId = itemInput.locationId;
        if (!locationId) {
          const locRes = await client.query<{ location_id: string }>(
            `SELECT slb.location_id
             FROM inventory.stock_location_balances slb
             JOIN inventory.warehouse_locations wl ON wl.id = slb.location_id
             WHERE slb.item_id = $1 AND slb.warehouse_id = $2 AND slb.quantity_on_hand >= $3
             ORDER BY wl.is_default DESC, slb.quantity_on_hand DESC
             LIMIT 1`,
            [itemInput.itemId, warehouseId, quantityNum],
          );
          locationId = locRes.rows[0]?.location_id;
          if (!locationId) {
            const defLoc = await client.query<{ id: string }>(
              `SELECT id FROM inventory.warehouse_locations WHERE warehouse_id = $1 AND is_default LIMIT 1`,
              [warehouseId],
            );
            locationId = defLoc.rows[0]?.id;
          }
          if (!locationId) {
            const anyLoc = await client.query<{ id: string }>(
              `SELECT id FROM inventory.warehouse_locations WHERE warehouse_id = $1 LIMIT 1`,
              [warehouseId],
            );
            locationId = anyLoc.rows[0]?.id;
          }
        }

        if (!locationId) {
          throw new StockOperationError(400, `ไม่พบตำแหน่งจัดเก็บในคลังสำหรับสินค้า "${item.part_name}"`);
        }

        const movementId = randomUUID();
        const itemReason = itemInput.reason || input.reason;
        const notes = `เบิกจ่าย: ${input.recipientName.trim()}${itemReason ? ` | ${itemReason.trim()}` : ''}`;
        const negativeQty = -quantityNum;

        await client.query(
          `SELECT stock_app.record_stock_movement($1, $2, $3, $4, 'issue'::inventory.movement_type, $5, 0, 'manual'::inventory.movement_reference_type, $6, $7)`,
          [
            movementId,
            itemInput.itemId,
            warehouseId,
            locationId,
            negativeQty,
            input.performedBy,
            notes,
          ],
        );

        const updatedBalRes = await client.query<{ total: string }>(
          `SELECT COALESCE(SUM(quantity_on_hand), 0)::text AS total
           FROM inventory.stock_balances WHERE item_id = $1`,
          [itemInput.itemId],
        );

        results.push({
          movementId,
          itemId: itemInput.itemId,
          partName: item.part_name,
          partNo: item.part_no,
          warehouseId,
          issuedQuantity: quantityNum.toString(),
          remainingStock: updatedBalRes.rows[0]?.total ?? '0',
        });
      }

      await client.query(
        `INSERT INTO core.audit_logs (actor_user_id, action, entity_type, entity_id, description, severity)
         VALUES ($1, 'stock.issue', 'stock_ledger', $2, $3, 'info'::core.audit_severity)`,
        [
          input.performedBy,
          batchId,
          `Goods issued: ${results.length} item(s) to ${input.recipientName}`,
        ],
      );

      await client.query('COMMIT');
      return {
        batchId,
        recipientName: input.recipientName,
        reason: input.reason,
        items: results,
        totalItems: results.length,
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async recordStockIssue(input: StockIssueInput): Promise<StockIssueResult> {
    const batchRes = await this.recordStockIssueBatch({
      recipientName: input.recipientName,
      reason: input.reason,
      performedBy: input.performedBy,
      warehouseId: input.warehouseId,
      items: [
        {
          itemId: input.itemId,
          warehouseId: input.warehouseId,
          locationId: input.locationId,
          quantity: input.quantity,
          reason: input.reason,
        },
      ],
    });
    const first = batchRes.items[0];
    if (!first) {
      throw new StockOperationError(500, 'ไม่สามารถบันทึกรายการเบิกจ่ายได้');
    }
    return {
      movementId: first.movementId,
      itemId: first.itemId,
      partName: first.partName,
      warehouseId: first.warehouseId,
      issuedQuantity: first.issuedQuantity,
      remainingStock: first.remainingStock,
    };
  }

  async recordStockReceiptBatch(input: StockReceiptBatchInput): Promise<StockReceiptBatchResult> {
    if (!input.items || input.items.length === 0) {
      throw new StockOperationError(400, 'กรุณาระบุรายการสินค้าที่ต้องการรับเข้าอย่างน้อย 1 รายการ');
    }

    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query("SET LOCAL stock_app.skip_lot_lines_trigger = 'on'");
      const results: StockReceiptBatchItemResult[] = [];
      const batchId = randomUUID();

      let supplierId: string | null = null;
      if (input.supplierName?.trim()) {
        const supRes = await client.query<{ id: string }>(
          `SELECT id FROM procurement.suppliers WHERE name = $1 LIMIT 1`,
          [input.supplierName.trim()],
        );
        supplierId = supRes.rows[0]?.id || null;
      }

      for (const itemInput of input.items) {
        const warehouseId = itemInput.warehouseId || input.warehouseId;
        if (!warehouseId) {
          throw new StockOperationError(400, 'กรุณาระบุคลังสินค้าที่ต้องการรับเข้า');
        }

        const quantityNum = Number(itemInput.quantity);
        if (isNaN(quantityNum) || quantityNum <= 0) {
          throw new StockOperationError(400, 'จำนวนที่รับเข้าต้องเป็นตัวเลขมากกว่า 0');
        }

        const itemRes = await client.query<{ part_name: string; part_no: string | null; is_active: boolean }>(
          `SELECT part_name, part_no, is_active FROM inventory.items WHERE id = $1`,
          [itemInput.itemId],
        );
        const item = itemRes.rows[0];
        if (!item || !item.is_active) {
          throw new StockOperationError(404, `ไม่พบสินค้าที่เปิดใช้งาน (ID: ${itemInput.itemId})`);
        }

        let locationId = itemInput.locationId;
        if (!locationId) {
          const defLoc = await client.query<{ id: string }>(
            `SELECT id FROM inventory.warehouse_locations WHERE warehouse_id = $1 AND is_default LIMIT 1`,
            [warehouseId],
          );
          locationId = defLoc.rows[0]?.id;
          if (!locationId) {
            const anyLoc = await client.query<{ id: string }>(
              `SELECT id FROM inventory.warehouse_locations WHERE warehouse_id = $1 LIMIT 1`,
              [warehouseId],
            );
            locationId = anyLoc.rows[0]?.id;
          }
        }

        if (!locationId) {
          throw new StockOperationError(400, `ไม่พบตำแหน่งจัดเก็บในคลังสำหรับสินค้า "${item.part_name}"`);
        }

        const effectiveUnitCost =
          itemInput.unitCost !== undefined && itemInput.unitCost !== '' && Number(itemInput.unitCost) >= 0
            ? Number(itemInput.unitCost)
            : 0;

        const effectiveSellPrice =
          itemInput.unitSellPrice !== undefined && itemInput.unitSellPrice !== '' && Number(itemInput.unitSellPrice) >= 0
            ? Number(itemInput.unitSellPrice)
            : undefined;

        if (effectiveSellPrice !== undefined && effectiveUnitCost > 0) {
          await client.query(
            `UPDATE inventory.items SET unit_sell_price = $1, unit_cost = $2, updated_at = NOW() WHERE id = $3`,
            [effectiveSellPrice, effectiveUnitCost, itemInput.itemId],
          );
        } else if (effectiveSellPrice !== undefined) {
          await client.query(
            `UPDATE inventory.items SET unit_sell_price = $1, updated_at = NOW() WHERE id = $2`,
            [effectiveSellPrice, itemInput.itemId],
          );
        } else if (effectiveUnitCost > 0) {
          await client.query(
            `UPDATE inventory.items SET unit_cost = $1, updated_at = NOW() WHERE id = $2`,
            [effectiveUnitCost, itemInput.itemId],
          );
        }

        const movementId = randomUUID();
        const notesParts = [
          input.poNumber ? `PO: ${input.poNumber.trim()}` : '',
          itemInput.lotNumber ? `ล็อต: ${itemInput.lotNumber.trim()}` : '',
          input.supplierName ? `ผู้จำหน่าย: ${input.supplierName.trim()}` : '',
          effectiveSellPrice !== undefined
            ? `ราคาขาย: ฿${Number(effectiveSellPrice).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
            : '',
          itemInput.notes ? itemInput.notes.trim() : input.notes ? input.notes.trim() : 'รับเข้าพัสดุเพิ่มเติม',
        ].filter(Boolean);
        const notes = notesParts.join(' | ');

        let lotId: string | null = null;
        const lotNo = itemInput.lotNumber?.trim();
        const poNo = input.poNumber?.trim();
        if (lotNo && poNo) {
          const lotRes = await client.query<{ id: string }>(
            `INSERT INTO inventory.lots (
               lot_no, po_number, supplier_id, received_by, received_at, note
             ) VALUES (
               $1, $2, $3, $4, NOW(), $5
             )
             ON CONFLICT (lot_no) DO UPDATE SET
               po_number = EXCLUDED.po_number,
               supplier_id = COALESCE(EXCLUDED.supplier_id, inventory.lots.supplier_id),
               note = COALESCE(EXCLUDED.note, inventory.lots.note)
             RETURNING id`,
            [
              lotNo,
              poNo,
              supplierId,
              input.performedBy,
              itemInput.notes ? itemInput.notes.trim() : input.notes ? input.notes.trim() : null,
            ],
          );
          lotId = lotRes.rows[0]?.id || null;

          if (lotId) {
            await client.query(
              `INSERT INTO inventory.lot_lines (
                 lot_id, part_id, quantity, cost_per_unit, selling_price_snapshot
               ) VALUES ($1, $2, $3, $4, $5)`,
              [
                lotId,
                itemInput.itemId,
                quantityNum,
                effectiveUnitCost,
                effectiveSellPrice ?? 0,
              ],
            );
          }
        }

        await client.query(
          `SELECT stock_app.record_stock_movement($1, $2, $3, $4, 'receipt'::inventory.movement_type, $5, $6, 'manual'::inventory.movement_reference_type, $7, $8, $9)`,
          [
            movementId,
            itemInput.itemId,
            warehouseId,
            locationId,
            quantityNum,
            effectiveUnitCost,
            input.performedBy,
            notes,
            lotId,
          ],
        );

        const updatedBalRes = await client.query<{ total: string }>(
          `SELECT COALESCE(SUM(quantity_on_hand), 0)::text AS total
           FROM inventory.stock_balances WHERE item_id = $1`,
          [itemInput.itemId],
        );

        results.push({
          movementId,
          itemId: itemInput.itemId,
          partName: item.part_name,
          partNo: item.part_no,
          warehouseId,
          receivedQuantity: quantityNum.toString(),
          newStock: updatedBalRes.rows[0]?.total ?? '0',
          unitCost: effectiveUnitCost,
          unitSellPrice: effectiveSellPrice,
          lotNumber: itemInput.lotNumber,
        });
      }

      await client.query(
        `INSERT INTO core.audit_logs (actor_user_id, action, entity_type, entity_id, description, severity)
         VALUES ($1, 'stock.receipt', 'stock_ledger', $2, $3, 'info'::core.audit_severity)`,
        [
          input.performedBy,
          batchId,
          `Goods received: ${results.length} item(s)${input.supplierName ? ` from ${input.supplierName}` : ''}`,
        ],
      );

      await client.query('COMMIT');
      return {
        batchId,
        poNumber: input.poNumber,
        supplierName: input.supplierName,
        notes: input.notes,
        items: results,
        totalItems: results.length,
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async recordStockReceipt(input: StockReceiptInput): Promise<StockReceiptResult> {
    const batchRes = await this.recordStockReceiptBatch({
      poNumber: input.poNumber,
      supplierName: input.supplierName,
      warehouseId: input.warehouseId,
      notes: input.notes,
      performedBy: input.performedBy,
      items: [
        {
          itemId: input.itemId,
          warehouseId: input.warehouseId,
          locationId: input.locationId,
          quantity: input.quantity,
          unitCost: input.unitCost,
          unitSellPrice: input.unitSellPrice,
          lotNumber: input.lotNumber,
          notes: input.notes,
        },
      ],
    });
    const first = batchRes.items[0];
    if (!first) {
      throw new StockOperationError(500, 'ไม่สามารถบันทึกรายการรับเข้าได้');
    }
    return {
      movementId: first.movementId,
      itemId: first.itemId,
      partName: first.partName,
      warehouseId: first.warehouseId,
      receivedQuantity: first.receivedQuantity,
      newStock: first.newStock,
    };
  }

  async createRequisition(input: CreateRequisitionInput): Promise<CreateRequisitionResult> {
    if (!input.items || input.items.length === 0) {
      throw new StockOperationError(400, 'กรุณาระบุรายการสินค้าที่ต้องการเบิกอย่างน้อย 1 รายการ');
    }
    if (!input.borrowerName || input.borrowerName.trim() === '') {
      throw new StockOperationError(400, 'กรุณาระบุชื่อผู้เบิก / ช่าง');
    }

    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      let warehouseId = input.warehouseId;
      if (!warehouseId) {
        const whRes = await client.query<{ id: string }>(
          `SELECT id FROM inventory.warehouses WHERE status = 'active' OR status IS NULL ORDER BY created_at ASC LIMIT 1`,
        );
        warehouseId = whRes.rows[0]?.id;
      }
      if (!warehouseId) {
        throw new StockOperationError(400, 'ไม่พบคลังสินค้าที่เปิดใช้งานในระบบ');
      }

      // 1. Validate and prepare all items
      const preparedItems: Array<{
        itemId: string;
        quantityNum: number;
        partName: string;
        returnPolicy: 'full' | 'partial' | 'none';
        locationId: string;
      }> = [];

      for (const itemInput of input.items) {
        const quantityNum = Number(itemInput.quantity);
        if (Number.isNaN(quantityNum) || quantityNum <= 0) {
          throw new StockOperationError(400, `จำนวนที่เบิกต้องเป็นตัวเลขมากกว่า 0`);
        }

        const itemRes = await client.query<{
          part_name: string;
          part_no: string;
          is_active: boolean;
          return_policy: string | null;
        }>(
          `SELECT part_name, part_no, is_active, return_policy::text FROM inventory.items WHERE id = $1`,
          [itemInput.itemId],
        );
        const item = itemRes.rows[0];
        if (!item || !item.is_active) {
          throw new StockOperationError(404, `ไม่พบสินค้าที่เปิดใช้งาน (ID: ${itemInput.itemId})`);
        }

        const balRes = await client.query<{ onHand: string; reserved: string }>(
          `SELECT COALESCE(SUM(quantity_on_hand), 0)::text AS "onHand",
                  COALESCE(SUM(quantity_reserved), 0)::text AS "reserved"
           FROM inventory.stock_balances
           WHERE item_id = $1 AND warehouse_id = $2`,
          [itemInput.itemId, warehouseId],
        );
        const onHand = Number(balRes.rows[0]?.onHand ?? '0');
        const reserved = Number(balRes.rows[0]?.reserved ?? '0');
        const available = onHand - reserved;

        if (available < quantityNum) {
          throw new StockOperationError(
            400,
            `สินค้า "${item.part_name}" ในคลังมีไม่พอเบิก (คงเหลือ ${available.toFixed(3)}, ต้องการเบิก ${quantityNum.toFixed(3)})`,
          );
        }

        const defLoc = await client.query<{ id: string }>(
          `SELECT id FROM inventory.warehouse_locations WHERE warehouse_id = $1 ORDER BY is_default DESC LIMIT 1`,
          [warehouseId],
        );
        const locationId = defLoc.rows[0]?.id;
        if (!locationId) {
          throw new StockOperationError(400, `ไม่พบตำแหน่งจัดเก็บในคลังสำหรับสินค้า "${item.part_name}"`);
        }

        preparedItems.push({
          itemId: itemInput.itemId,
          quantityNum,
          partName: item.part_name,
          returnPolicy: (item.return_policy as 'full' | 'partial' | 'none') || 'full',
          locationId,
        });
      }

      // Check if all items in this requisition are consumable (return_policy === 'none')
      const allConsumable = preparedItems.every((it) => it.returnPolicy === 'none');
      const initialReqStatus = allConsumable ? 'completed' : 'pending';

      const countRes = await client.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM stock_app.requisitions`,
      );
      const reqSeq = (Number(countRes.rows[0]?.count ?? '0') + 1).toString().padStart(4, '0');
      const nowStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const requisitionNo = `REQ-${nowStr}-${reqSeq}`;
      const requisitionId = randomUUID();

      await client.query(
        `INSERT INTO stock_app.requisitions (
           id, requisition_no, warehouse_id, borrower_name, department, reason,
           expected_return_date, evidence_photo_url, status, performed_by, notes
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          requisitionId,
          requisitionNo,
          warehouseId,
          input.borrowerName.trim(),
          input.department ? input.department.trim() : null,
          input.reason ? input.reason.trim() : null,
          input.expectedReturnDate ? input.expectedReturnDate : null,
          input.evidencePhotoUrl ? input.evidencePhotoUrl.trim() : null,
          initialReqStatus,
          input.performedBy,
          input.notes ? input.notes.trim() : null,
        ],
      );

      for (const prep of preparedItems) {
        const movementId = randomUUID();
        const movementNotes = `ใบเบิก: ${requisitionNo} | ผู้เบิก: ${input.borrowerName.trim()}${input.reason ? ` | ${input.reason.trim()}` : ''}`;
        const negativeQty = -prep.quantityNum;

        await client.query(
          `SELECT stock_app.record_stock_movement($1, $2, $3, $4, 'issue'::inventory.movement_type, $5, 0, 'manual'::inventory.movement_reference_type, $6, $7)`,
          [
            movementId,
            prep.itemId,
            warehouseId,
            prep.locationId,
            negativeQty,
            input.performedBy,
            movementNotes,
          ],
        );

        const isConsumable = prep.returnPolicy === 'none';
        const consumedQty = isConsumable ? prep.quantityNum : 0;
        const lineStatus = isConsumable ? 'completed' : 'pending';

        const reqItemId = randomUUID();
        await client.query(
          `INSERT INTO stock_app.requisition_items (
             id, requisition_id, item_id, quantity_issued, quantity_returned, quantity_consumed, unit_cost, status, movement_id
           ) VALUES ($1, $2, $3, $4, 0, $5, 0, $6, $7)`,
          [
            reqItemId,
            requisitionId,
            prep.itemId,
            prep.quantityNum,
            consumedQty,
            lineStatus,
            movementId,
          ],
        );
      }

      await client.query('COMMIT');
      return {
        requisitionId,
        requisitionNo,
        borrowerName: input.borrowerName.trim(),
        expectedReturnDate: input.expectedReturnDate,
        itemsCount: input.items.length,
        status: initialReqStatus,
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async getPendingRequisitions(search?: string): Promise<PendingRequisitionSummary[]> {
    let query = `
      SELECT r.id, r.requisition_no, r.borrower_name, r.department, r.reason,
             r.expected_return_date::text, r.status, r.created_at::text
      FROM stock_app.requisitions r
      WHERE r.status IN ('pending', 'partially_returned')
    `;
    const params: unknown[] = [];

    if (search && search.trim() !== '') {
      params.push(`%${search.trim()}%`);
      query += ` AND (r.requisition_no ILIKE $1 OR r.borrower_name ILIKE $1 OR r.department ILIKE $1)`;
    }
    query += ` ORDER BY r.created_at DESC LIMIT 100`;

    const res = await this.pool.query<{
      id: string;
      requisition_no: string;
      borrower_name: string;
      department: string | null;
      reason: string | null;
      expected_return_date: string | null;
      status: string;
      created_at: string;
    }>(query, params);

    const requisitions: PendingRequisitionSummary[] = [];

    for (const row of res.rows) {
      const itemsRes = await this.pool.query<{
        id: string;
        item_id: string;
        part_name: string;
        part_no: string;
        return_policy: string;
        quantity_issued: string;
        quantity_returned: string;
        quantity_consumed: string;
        status: string;
      }>(
        `SELECT ri.id, ri.item_id, i.part_name, i.part_no,
                COALESCE(i.return_policy::text, 'full') AS return_policy,
                ri.quantity_issued::text, ri.quantity_returned::text,
                COALESCE(ri.quantity_consumed, 0)::text AS quantity_consumed, ri.status
         FROM stock_app.requisition_items ri
         JOIN inventory.items i ON i.id = ri.item_id
         WHERE ri.requisition_id = $1
         ORDER BY ri.created_at ASC`,
        [row.id],
      );

      const items: PendingRequisitionItem[] = itemsRes.rows.map((item) => {
        const issued = Number(item.quantity_issued);
        const returned = Number(item.quantity_returned);
        const consumed = Number(item.quantity_consumed);
        const remaining = Math.max(0, issued - (returned + consumed));
        return {
          id: item.id,
          itemId: item.item_id,
          partName: item.part_name,
          partNo: item.part_no,
          returnPolicy: item.return_policy || 'full',
          quantityIssued: issued.toFixed(3),
          quantityReturned: returned.toFixed(3),
          quantityConsumed: consumed.toFixed(3),
          remainingQuantity: remaining.toFixed(3),
          status: item.status,
        };
      });

      let daysDiff = 0;
      let isOverdue = false;
      if (row.expected_return_date) {
        const diffMs = Date.now() - new Date(row.expected_return_date).getTime();
        daysDiff = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        isOverdue = daysDiff > 0;
      }

      requisitions.push({
        id: row.id,
        requisitionNo: row.requisition_no,
        borrowerName: row.borrower_name,
        department: row.department,
        reason: row.reason,
        expectedReturnDate: row.expected_return_date,
        isOverdue,
        daysDiff,
        status: row.status,
        createdAt: row.created_at,
        items,
      });
    }

    return requisitions;
  }

  async recordReturn(input: RecordReturnInput): Promise<RecordReturnResult> {
    if (!input.items || input.items.length === 0) {
      throw new StockOperationError(400, 'กรุณาระบุรายการสินค้าที่ต้องการคืนอย่างน้อย 1 รายการ');
    }
    if (!input.returnerName || input.returnerName.trim() === '') {
      throw new StockOperationError(400, 'กรุณาระบุชื่อผู้นำส่งคืน');
    }

    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      const reqRes = await client.query<{
        id: string;
        requisition_no: string;
        warehouse_id: string;
        expected_return_date: string | null;
        status: string;
      }>(
        `SELECT id, requisition_no, warehouse_id, expected_return_date::text, status
         FROM stock_app.requisitions WHERE id = $1 FOR UPDATE`,
        [input.requisitionId],
      );
      const req = reqRes.rows[0];
      if (!req) {
        throw new StockOperationError(404, 'ไม่พบใบเบิกที่ระบุ');
      }

      const actualDate = input.actualReturnDate ? new Date(input.actualReturnDate) : new Date();
      let daysDifference = 0;
      let isOverdue = false;
      let daysText = 'ตรงตามกำหนด';

      if (req.expected_return_date) {
        const expectedDate = new Date(req.expected_return_date);
        const diffMs = actualDate.getTime() - expectedDate.getTime();
        daysDifference = Math.round(diffMs / (1000 * 60 * 60 * 24));
        if (daysDifference > 0) {
          isOverdue = true;
          daysText = `คืนช้ากว่ากำหนด ${daysDifference} วัน`;
        } else if (daysDifference < 0) {
          daysText = `คืนก่อนกำหนด ${Math.abs(daysDifference)} วัน`;
        }
      }

      const countRes = await client.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM stock_app.returns`,
      );
      const retSeq = (Number(countRes.rows[0]?.count ?? '0') + 1).toString().padStart(4, '0');
      const nowStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const returnNo = `RET-${nowStr}-${retSeq}`;
      const returnId = randomUUID();

      await client.query(
        `INSERT INTO stock_app.returns (
           id, return_no, requisition_id, returner_name, actual_return_date,
           days_difference, evidence_photo_url, received_by, notes
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          returnId,
          returnNo,
          req.id,
          input.returnerName.trim(),
          actualDate.toISOString(),
          daysDifference,
          input.evidencePhotoUrl ? input.evidencePhotoUrl.trim() : null,
          input.receivedBy,
          input.notes ? input.notes.trim() : null,
        ],
      );

      for (const itemInput of input.items) {
        const returnQty = Number(itemInput.quantityReturned ?? itemInput.quantity ?? 0);
        const consumedQty = Number(itemInput.quantityConsumed ?? 0);

        if (Number.isNaN(returnQty) || returnQty < 0) {
          throw new StockOperationError(400, 'จำนวนที่คืนต้องไม่ติดลบ');
        }
        if (Number.isNaN(consumedQty) || consumedQty < 0) {
          throw new StockOperationError(400, 'จำนวนที่ใช้ไปต้องไม่ติดลบ');
        }
        if (returnQty === 0 && consumedQty === 0) {
          throw new StockOperationError(400, 'ต้องระบุจำนวนคืนคลัง หรือ จำนวนที่ใช้ไปในงาน อย่างน้อยหนึ่งอย่างมากกว่า 0');
        }

        const lineRes = await client.query<{
          id: string;
          item_id: string;
          quantity_issued: string;
          quantity_returned: string;
          quantity_consumed: string;
          unit_cost: string;
          part_name: string;
        }>(
          `SELECT ri.id, ri.item_id, ri.quantity_issued::text, ri.quantity_returned::text,
                  COALESCE(ri.quantity_consumed, 0)::text AS quantity_consumed,
                  ri.unit_cost::text, i.part_name
           FROM stock_app.requisition_items ri
           JOIN inventory.items i ON i.id = ri.item_id
           WHERE ri.id = $1 AND ri.requisition_id = $2 FOR UPDATE`,
          [itemInput.requisitionItemId, req.id],
        );
        const line = lineRes.rows[0];
        if (!line) {
          throw new StockOperationError(404, `ไม่พบรายการสินค้าในใบเบิก (${itemInput.requisitionItemId})`);
        }

        const issued = Number(line.quantity_issued);
        const currentReturned = Number(line.quantity_returned);
        const currentConsumed = Number(line.quantity_consumed);
        const newTotalReturned = currentReturned + returnQty;
        const newTotalConsumed = currentConsumed + consumedQty;

        if (newTotalReturned + newTotalConsumed > issued) {
          throw new StockOperationError(
            400,
            `ไม่สามารถบันทึกยอดรวม (คืน ${newTotalReturned} + ใช้ไป ${newTotalConsumed}) เกินจำนวนที่เบิก (${issued}) สำหรับสินค้า "${line.part_name}"`,
          );
        }

        let movementId: string | null = null;
        if (returnQty > 0) {
          const defLoc = await client.query<{ id: string }>(
            `SELECT id FROM inventory.warehouse_locations WHERE warehouse_id = $1 ORDER BY is_default DESC LIMIT 1`,
            [req.warehouse_id],
          );
          const locationId = defLoc.rows[0]?.id;
          if (!locationId) {
            throw new StockOperationError(400, 'ไม่พบตำแหน่งจัดเก็บในคลังสำหรับรับคืนสินค้า');
          }

          const condition = itemInput.condition || 'good';
          if (condition !== 'lost') {
            movementId = randomUUID();
            const conditionLabel = condition === 'damaged' ? ' (สภาพชำรุด)' : '';
            const movementNotes = `รับคืนพัสดุ: ${returnNo} อ้างอิง ${req.requisition_no} | ผู้คืน: ${input.returnerName.trim()}${conditionLabel}${itemInput.notes ? ` | ${itemInput.notes.trim()}` : ''}`;

            await client.query(
              `SELECT stock_app.record_stock_movement($1, $2, $3, $4, 'return'::inventory.movement_type, $5, $6, 'manual'::inventory.movement_reference_type, $7, $8)`,
              [
                movementId,
                line.item_id,
                req.warehouse_id,
                locationId,
                returnQty,
                Number(line.unit_cost),
                input.receivedBy,
                movementNotes,
              ],
            );
          }
        }

        const lineStatus = (newTotalReturned + newTotalConsumed) >= issued ? 'completed' : 'partially_returned';
        await client.query(
          `UPDATE stock_app.requisition_items
           SET quantity_returned = $1, quantity_consumed = $2, status = $3
           WHERE id = $4`,
          [newTotalReturned, newTotalConsumed, lineStatus, line.id],
        );

        const retItemId = randomUUID();
        const condition = itemInput.condition || 'good';
        await client.query(
          `INSERT INTO stock_app.return_items (
             id, return_id, requisition_item_id, item_id, quantity_returned, condition, movement_id, notes
           ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            retItemId,
            returnId,
            line.id,
            line.item_id,
            returnQty,
            condition,
            movementId,
            itemInput.notes ? itemInput.notes.trim() : null,
          ],
        );
      }

      const allItemsRes = await client.query<{ all_completed: boolean }>(
        `SELECT bool_and((quantity_returned + quantity_consumed) >= quantity_issued) AS all_completed
         FROM stock_app.requisition_items WHERE requisition_id = $1`,
        [req.id],
      );
      const reqStatus = allItemsRes.rows[0]?.all_completed ? 'completed' : 'partially_returned';

      await client.query(
        `UPDATE stock_app.requisitions SET status = $1, updated_at = NOW() WHERE id = $2`,
        [reqStatus, req.id],
      );

      await client.query('COMMIT');
      return {
        returnId,
        returnNo,
        requisitionId: req.id,
        requisitionNo: req.requisition_no,
        returnerName: input.returnerName.trim(),
        daysDifference,
        isOverdue,
        daysText,
        returnedItemsCount: input.items.length,
        requisitionStatus: reqStatus,
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async recordSale(input: RecordSaleInput): Promise<RecordSaleResult> {
    if (!input.items || input.items.length === 0) {
      throw new StockOperationError(400, 'กรุณาระบุรายการสินค้าที่ขายอย่างน้อย 1 รายการ');
    }
    if (!input.customerName || input.customerName.trim() === '') {
      throw new StockOperationError(400, 'กรุณาระบุชื่อลูกค้า / บริษัทลูกค้า');
    }

    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      let warehouseId = input.warehouseId;
      if (!warehouseId) {
        const whRes = await client.query<{ id: string }>(
          `SELECT id FROM inventory.warehouses WHERE status = 'active' OR status IS NULL ORDER BY created_at ASC LIMIT 1`,
        );
        warehouseId = whRes.rows[0]?.id;
      }
      if (!warehouseId) {
        throw new StockOperationError(400, 'ไม่พบคลังสินค้าที่เปิดใช้งานในระบบ');
      }

      const countRes = await client.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count FROM stock_app.sales`,
      );
      const saleSeq = (Number(countRes.rows[0]?.count ?? '0') + 1).toString().padStart(4, '0');
      const nowStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      const saleNo = `SALE-${nowStr}-${saleSeq}`;
      const saleId = randomUUID();

      let totalAmount = 0;
      for (const itemInput of input.items) {
        const qty = Number(itemInput.quantity);
        const price = Number(itemInput.unitPrice);
        if (Number.isNaN(qty) || qty <= 0) {
          throw new StockOperationError(400, 'จำนวนที่ขายต้องมากกว่า 0');
        }
        if (Number.isNaN(price) || price < 0) {
          throw new StockOperationError(400, 'ราคาขายต้องไม่ติดลบ');
        }
        totalAmount += qty * price;
      }

      await client.query(
        `INSERT INTO stock_app.sales (
           id, sale_no, warehouse_id, customer_name, customer_phone, customer_tax_id,
           customer_address, total_amount, payment_method, sold_by, notes
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          saleId,
          saleNo,
          warehouseId,
          input.customerName.trim(),
          input.customerPhone ? input.customerPhone.trim() : null,
          input.customerTaxId ? input.customerTaxId.trim() : null,
          input.customerAddress ? input.customerAddress.trim() : null,
          totalAmount.toFixed(2),
          input.paymentMethod || 'cash',
          input.soldBy,
          input.notes ? input.notes.trim() : null,
        ],
      );

      for (const itemInput of input.items) {
        const quantityNum = Number(itemInput.quantity);
        const unitPriceNum = Number(itemInput.unitPrice);
        const subtotal = quantityNum * unitPriceNum;

        const itemRes = await client.query<{ part_name: string; part_no: string; is_active: boolean }>(
          `SELECT part_name, part_no, is_active FROM inventory.items WHERE id = $1`,
          [itemInput.itemId],
        );
        const item = itemRes.rows[0];
        if (!item || !item.is_active) {
          throw new StockOperationError(404, `ไม่พบสินค้าที่เปิดใช้งาน (ID: ${itemInput.itemId})`);
        }

        const balRes = await client.query<{ onHand: string; reserved: string }>(
          `SELECT COALESCE(SUM(quantity_on_hand), 0)::text AS "onHand",
                  COALESCE(SUM(quantity_reserved), 0)::text AS "reserved"
           FROM inventory.stock_balances
           WHERE item_id = $1 AND warehouse_id = $2`,
          [itemInput.itemId, warehouseId],
        );
        const onHand = Number(balRes.rows[0]?.onHand ?? '0');
        const reserved = Number(balRes.rows[0]?.reserved ?? '0');
        const available = onHand - reserved;

        if (available < quantityNum) {
          throw new StockOperationError(
            400,
            `สินค้า "${item.part_name}" มีไม่พอขาย (คงเหลือ ${available.toFixed(3)}, ต้องการขาย ${quantityNum.toFixed(3)})`,
          );
        }

        const defLoc = await client.query<{ id: string }>(
          `SELECT id FROM inventory.warehouse_locations WHERE warehouse_id = $1 ORDER BY is_default DESC LIMIT 1`,
          [warehouseId],
        );
        const locationId = defLoc.rows[0]?.id;
        if (!locationId) {
          throw new StockOperationError(400, `ไม่พบตำแหน่งจัดเก็บในคลังสำหรับสินค้า "${item.part_name}"`);
        }

        const movementId = randomUUID();
        const movementNotes = `ขายสินค้า: ${saleNo} | ลูกค้า: ${input.customerName.trim()} | ราคาขาย ฿${unitPriceNum.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
        const negativeQty = -quantityNum;

        await client.query(
          `SELECT stock_app.record_stock_movement($1, $2, $3, $4, 'sale'::inventory.movement_type, $5, $6, 'manual'::inventory.movement_reference_type, $7, $8)`,
          [
            movementId,
            itemInput.itemId,
            warehouseId,
            locationId,
            negativeQty,
            0,
            input.soldBy,
            movementNotes,
          ],
        );

        const saleItemId = randomUUID();
        await client.query(
          `INSERT INTO stock_app.sale_items (
             id, sale_id, item_id, quantity, unit_price, subtotal, movement_id
           ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            saleItemId,
            saleId,
            itemInput.itemId,
            quantityNum,
            unitPriceNum.toFixed(2),
            subtotal.toFixed(2),
            movementId,
          ],
        );
      }

      await client.query('COMMIT');
      return {
        saleId,
        saleNo,
        customerName: input.customerName.trim(),
        totalAmount: totalAmount.toFixed(2),
        itemsCount: input.items.length,
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}
