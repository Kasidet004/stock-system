export interface UserPrincipal {
  userId: string;
  name: string | null;
  email: string;
  departmentId: string | null;
  roles: string[];
  permissions: string[];
}

export interface Product {
  id: string;
  partName: string;
  partNo: string;
  barcode: string | null;
  itemType: string;
  returnPolicy?: 'full' | 'partial' | 'none' | 'container_only' | string | null;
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
  isActive?: boolean;
  unitCost?: string | number | null;
  unitSellPrice?: string | number | null;
  imagePath?: string | null;
  quantityOnHand: string;
  quantityReserved: string;
  quantityAvailable: string;
}

export interface UpdateProductPayload {
  partName?: string;
  partNo?: string;
  itemType?: 'part' | 'product' | 'service' | 'tool';
  returnPolicy?: 'full' | 'partial' | 'none' | 'container_only';
  companyId?: string;
  categoryId?: string;
  unitId?: string;
  brandId?: string | null;
  unitCost?: number;
  unitSellPrice?: number;
  reorderPoint?: number | null;
  isActive?: boolean;
  imagePath?: string | null;
}

export interface UpdateProductResponse {
  product: {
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
  };
}

export interface WarehouseLotStock {
  lotId: string;
  lotNumber: string | null;
  quantityOnHand: string;
}

export interface WarehouseStockDetail {
  warehouseId: string;
  warehouseName: string;
  warehouseCode: string;
  quantityOnHand: string;
  quantityReserved: string;
  quantityAvailable: string;
  lots: WarehouseLotStock[];
}

export interface ProductStockDetail {
  itemId: string;
  quantityOnHand: string;
  quantityReserved: string;
  quantityAvailable: string;
  warehouses: WarehouseStockDetail[];
}

export interface AdjustmentLotOption {
  lotLineId: string;
  lotId: string;
  lotNo: string;
  partId: string;
  stockCode: string;
  description: string;
  remainingQuantity: string;
}

export interface StockAdjustmentLine {
  id: string;
  itemId: string;
  partNo: string;
  partName: string;
  warehouseName: string;
  locationName: string;
  lotNo?: string | null;
  quantityRemoved?: string;
  quantityBefore: string;
  quantityAfter: string;
}

export type StockAdjustmentDirection = 'increase' | 'decrease';

export interface StockAdjustmentDetail {
  id: string;
  adjustmentNo: string;
  direction?: StockAdjustmentDirection;
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'cancelled' | string;
  reason: string;
  createdBy?: string | null;
  adjustedBy: string;
  approvedBy: string | null;
  createdAt?: string;
  lines: StockAdjustmentLine[];
}

export interface StockAdjustmentListItem {
  id: string;
  adjustmentNo: string;
  direction?: StockAdjustmentDirection;
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'cancelled' | string;
  reason: string;
  createdAt: string;
  creatorName: string | null;
}

export interface AlertHistoryItem {
  id: string;
  eventId: string;
  itemId: string;
  partNo: string;
  partName: string;
  warehouseId: string;
  warehouseName: string;
  recipientUserId: string;
  recipientName: string;
  recipientEmail: string;
  quantityOnHand: string;
  reorderPoint: string;
  deliveryStatus: 'pending' | 'sent' | 'failed';
  attemptCount: number;
  detectedAt: string;
  sentAt: string | null;
  lastError: string | null;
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
  createdAt: string;
}

export interface StockMovementsResponse {
  movements: StockMovementItem[];
  total: number;
}

export interface DailyMovementStat {
  date: string;
  label: string;
  receipts: number;
  issues: number;
  adjustments: number;
}

export interface MonthlyMovementStat {
  month: string;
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

export interface InventoryCategoryItem {
  id: string;
  name: string;
  code: string;
  abbreviation?: string;
}

export interface InventoryUnitItem {
  id: string;
  name: string;
  abbreviation: string;
}

export interface InventoryBrandItem {
  id: string;
  name: string;
  abbreviation?: string;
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

export interface InventoryCompanyItem {
  id: string;
  name: string;
  code: string;
  barcodeLetter?: string | null;
  taxId?: string | null;
  address?: string | null;
  tel?: string | null;
  email?: string | null;
  logoUrl?: string | null;
}

export interface InventoryMetadata {
  companies: InventoryCompanyItem[];
  categories: InventoryCategoryItem[];
  units: InventoryUnitItem[];
  brands: InventoryBrandItem[];
  warehouses: InventoryWarehouseItem[];
  suppliers?: InventorySupplierItem[];
}

export interface CreateProductPayload {
  partName: string;
  partNo: string;
  barcode?: string | null;
  itemType?: string;
  returnPolicy?: 'full' | 'partial' | 'none' | 'container_only';
  companyId?: string;
  categoryId: string;
  unitId: string;
  brandId?: string | null;
  unitCost?: number;
  unitSellPrice?: number;
  reorderPoint?: number | null;
  initialStock?: number;
  warehouseId?: string | null;
  imagePath?: string | null;
}

export interface CreateProductResponse {
  product: {
    id: string;
    partName: string;
    partNo: string;
  };
}

export interface StockIssuePayload {
  itemId: string;
  warehouseId: string;
  locationId?: string;
  quantity: number;
  recipientName: string;
  reason?: string;
}

export interface StockIssueResponse {
  result: {
    movementId: string;
    itemId: string;
    partName: string;
    warehouseId: string;
    issuedQuantity: string;
    remainingStock: string;
  };
}

export interface StockIssueBatchItemPayload {
  itemId: string;
  warehouseId?: string;
  locationId?: string;
  quantity: number;
  reason?: string;
}

export interface StockIssueBatchPayload {
  recipientName: string;
  warehouseId?: string;
  reason?: string;
  items: StockIssueBatchItemPayload[];
}

export interface StockIssueBatchResponse {
  result: {
    batchId: string;
    recipientName: string;
    reason?: string;
    totalItems: number;
    items: Array<{
      movementId: string;
      itemId: string;
      partName: string;
      partNo: string | null;
      warehouseId: string;
      issuedQuantity: string;
      remainingStock: string;
    }>;
  };
}

export interface StockReceiptPayload {
  itemId: string;
  warehouseId: string;
  locationId?: string;
  quantity: number;
  unitCost?: number;
  unitSellPrice?: number;
  poNumber?: string;
  lotNumber?: string;
  supplierId?: string;
  supplierName?: string;
  notes?: string;
}

export interface StockReceiptResponse {
  result: {
    movementId: string;
    itemId: string;
    partName: string;
    warehouseId: string;
    receivedQuantity: string;
    newStock: string;
  };
}

export interface StockReceiptBatchItemPayload {
  itemId: string;
  warehouseId?: string;
  locationId?: string;
  quantity: number;
  unitCost?: number;
  unitSellPrice?: number;
  lotNumber?: string;
  notes?: string;
}

export interface StockReceiptBatchPayload {
  poNumber?: string;
  supplierId?: string;
  supplierName?: string;
  warehouseId?: string;
  notes?: string;
  items: StockReceiptBatchItemPayload[];
}

export interface StockReceiptBatchResponse {
  result: {
    batchId: string;
    poNumber?: string;
    supplierName?: string;
    notes?: string;
    totalItems: number;
    items: Array<{
      movementId: string;
      itemId: string;
      partName: string;
      partNo: string | null;
      warehouseId: string;
      receivedQuantity: string;
      newStock: string;
      unitCost?: number;
      unitSellPrice?: number;
      lotNumber?: string;
    }>;
  };
}

export interface AppNotification {
  id: string;
  userId: string;
  moduleId: string | null;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'reminder' | 'update';
  isRead: boolean;
  link: string | null;
  createdAt: string;
}

export interface RequisitionItemPayload {
  itemId: string;
  quantity: number;
}

export interface CreateRequisitionPayload {
  warehouseId?: string;
  borrowerName: string;
  department?: string;
  reason?: string;
  expectedReturnDate?: string;
  evidencePhotoUrl?: string;
  notes?: string;
  items: RequisitionItemPayload[];
}

export interface CreateRequisitionResponse {
  result: {
    requisitionId: string;
    requisitionNo: string;
    borrowerName: string;
    expectedReturnDate?: string;
    itemsCount: number;
  };
}

export interface PendingRequisitionItem {
  id: string;
  itemId: string;
  partName: string;
  partNo: string;
  returnPolicy?: 'full' | 'partial' | 'none' | 'container_only' | string | null;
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

export interface ReturnItemPayload {
  requisitionItemId: string;
  quantity?: number;
  quantityReturned?: number;
  quantityConsumed?: number;
  condition?: 'good' | 'damaged' | 'lost';
  remark?: string;
  notes?: string;
}

export interface RecordReturnPayload {
  requisitionId: string;
  returnerName: string;
  actualReturnDate?: string;
  evidencePhotoUrl?: string;
  notes?: string;
  items: ReturnItemPayload[];
}

export interface RecordReturnResponse {
  result: {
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
  };
}

export interface SaleItemPayload {
  itemId: string;
  quantity: number;
  unitPrice?: number;
  discountPercent?: number;
}

export interface RecordSalePayload {
  companyId?: string;
  customerName: string;
  vesselName?: string;
  customerPhone?: string;
  customerTaxId?: string;
  customerAddress?: string;
  paymentMethod?: 'cash' | 'transfer' | 'credit';
  creditDays?: number;
  dueAt?: string;
  discountPercent?: number;
  notes?: string;
  items: SaleItemPayload[];
}

export interface RecordSaleResponse {
  result: {
    saleId: string;
    saleNo: string;
    invoiceNo: string | null;
    customerName: string;
    totalAmount: string;
    itemsCount: number;
  };
}

export interface SaleTotals {
  linesSubtotal: string;
  discountAmount: string;
  netTotal: string;
  cardFeeAmount: string;
  grandTotal: string;
}

export interface SaleRejectionRecord {
  id?: string;
  remark: string;
  rejectedBy?: string | null;
  rejectedAt: string;
}

export type InventoryRequestKind = 'requisition' | 'return' | 'sale';

export interface InventoryRequestRecord {
  id: string;
  kind: InventoryRequestKind;
  docNo: string;
  invoiceNo?: string | null;
  companyId?: string | null;
  companyName?: string | null;
  companyCode?: string | null;
  createdBy?: string | null;
  actorName: string;
  borrowerName?: string | null;
  returnerName?: string | null;
  customerName?: string | null;
  vesselName?: string | null;
  customerPhone?: string | null;
  customerTaxId?: string | null;
  customerAddress?: string | null;
  paymentMethod?: string | null;
  creditDays?: number | null;
  dueAt?: string | null;
  dueDate?: string | null;
  discountPercent?: string | null;
  totals?: SaleTotals | null;
  deliveredAt?: string | null;
  paymentStatus?: SalePaymentStatus | null;
  paidTotal?: string | null;
  balanceDue?: string | null;
  paymentCount?: number | null;
  note?: string | null;
  status: 'pending' | 'approved' | 'rejected' | 'expired' | string;
  createdAt: string;
  expiresAt: string | null;
  expectedReturnDate?: string | null;
  actualReturnDate?: string | null;
  reviewedByName: string | null;
  reviewedAt: string | null;
  evidenceImagePath: string | null;
  rejections?: SaleRejectionRecord[];
}

export interface InventoryRequestLineItem {
  id: string;
  partId: string;
  partName: string;
  partNo: string;
  unitName?: string | null;
  quantity: string;
  condition?: string | null;
  remark?: string | null;
  unitPriceSnapshot?: string | null;
  originalPrice?: string | null;
  soldPrice?: string | null;
  discountPercent?: string | null;
  lineTotal?: string | null;
  lineDiscountAmount?: string | null;
  lineNet?: string | null;
}

export interface InventoryRequestDetail extends InventoryRequestRecord {
  lines: InventoryRequestLineItem[];
}

export interface StockReservationRecord {
  id: string;
  sourceType: 'requisition' | 'sale' | string;
  sourceLineId: string;
  partId: string;
  partName: string;
  partNo: string;
  lotId: string;
  lotNo: string;
  quantity: string;
  status: 'active' | 'released' | 'consumed' | string;
  createdAt: string;
}

export type DamagedItemStatus = 'damaged' | 'good' | 'deactivated';

export interface DamagedItemStatusHistoryRecord {
  id: string;
  damagedItemId: string;
  fromStatus: DamagedItemStatus | null;
  toStatus: DamagedItemStatus;
  changedBy: string;
  changedByName?: string | null;
  changedAt: string;
}

export interface DamagedItemRecord {
  id: string;
  returnLineId: string;
  partId: string;
  partName: string;
  partNo: string;
  lotId: string;
  lotNo: string;
  quantity: string;
  remark: string;
  status: DamagedItemStatus | string;
  createdAt: string;
  createdBy: string;
  createdByName: string;
}

export interface DamagedItemDetail extends DamagedItemRecord {
  history: DamagedItemStatusHistoryRecord[];
}

export type LowStockAlertIntervalUnit = 'minute' | 'hour' | 'day';

export interface LowStockAlertSettings {
  id: string;
  isEnabled: boolean;
  intervalValue: number;
  intervalUnit: LowStockAlertIntervalUnit;
  timezone: string;
  lastRunAt: string | null;
  nextRunAt: string | null;
  updatedAt: string | null;
}

export interface LowStockAlertRecipient {
  id: string;
  email: string;
  isActive: boolean;
  createdAt?: string | null;
}

export interface LowStockAlertItem {
  partId: string;
  description: string;
  stockCode: string;
  available: string;
  reorderPoint: string;
}

export interface SupplierBankAccount {
  id?: string;
  bankName?: string | null;
  bankAccountName: string;
  bankAccountNumber: string;
}

export interface SupplierBrandRef {
  id: string;
  name: string;
  abbreviation?: string;
}

export interface SupplierRecord {
  id: string;
  name: string;
  abbreviation: string | null;
  contactName: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  category: string | null;
  status: string;
  taxId: string | null;
  paymentTerms: string | null;
  rating: number | null;
  notes: string | null;
  bankAccounts: SupplierBankAccount[];
  brandIds: string[];
  brands?: SupplierBrandRef[];
  createdAt: string | null;
  updatedAt: string | null;
}

export interface CreateSupplierPayload {
  name: string;
  abbreviation?: string;
  contactName?: string;
  email?: string;
  phone?: string;
  address?: string;
  taxId?: string;
  paymentTerms?: string;
  notes?: string;
  status?: 'active' | 'inactive';
  bankAccounts?: SupplierBankAccount[];
  brandIds?: string[];
}

export interface UpdateSupplierPayload {
  name?: string;
  abbreviation?: string;
  contactName?: string;
  email?: string;
  phone?: string;
  address?: string;
  taxId?: string;
  paymentTerms?: string;
  notes?: string;
  status?: 'active' | 'inactive';
  bankAccounts?: SupplierBankAccount[];
  brandIds?: string[];
}

export interface CrmClientLookupItem {
  id: string;
  name: string;
  companyName: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  taxId?: string | null;
}

export interface VesselLookupItem {
  id: string;
  name: string;
  vesselAbbreviation: string | null;
}

// Deposit / Installment Payments (max 5 rounds — /inventory/sales/:id/payments)
export type SalePaymentStatus = 'unpaid' | 'partially_paid' | 'paid' | 'overdue';

export interface SalePaymentRecord {
  id: string;
  saleId: string;
  roundNo: number;
  receiptNo?: string | null;
  amount: string;
  paymentMethod: 'cash' | 'transfer' | 'credit';
  cardFeeAmount: string;
  amountReceived: string;
  paidAt: string;
  reference: string | null;
  note: string | null;
  receivedByName: string | null;
  reversesPaymentId?: string | null;
}

export interface RecordSalePaymentPayload {
  amount: number;
  paymentMethod: 'cash' | 'transfer' | 'credit';
  paidAt?: string;
  reference?: string;
  note?: string;
}

export interface SalePaymentSummary {
  invoiceTotal: string;
  paidTotal: string;
  balanceDue: string;
  paymentStatus: SalePaymentStatus;
  roundsUsed: number;
  maxRounds: number;
  payments: SalePaymentRecord[];
}





