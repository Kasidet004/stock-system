import { sql } from 'drizzle-orm';
import {
  check,
  index,
  integer,
  numeric,
  pgSchema,
  pgView,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { usersInCore } from './introspection/schema.js';
import {
  itemsInInventory,
  warehousesInInventory,
} from './introspection/schema.js';

const stockApp = pgSchema('stock_app');

/** Stores each low-stock email delivery attempt by item and warehouse manager. */
export const alertLog = stockApp.table('alert_log', {
  id: uuid('id').defaultRandom().primaryKey(),
  eventId: uuid('event_id').notNull(),
  itemId: uuid('item_id').notNull().references(() => itemsInInventory.id),
  warehouseId: uuid('warehouse_id').notNull().references(() => warehousesInInventory.id),
  recipientUserId: uuid('recipient_user_id').notNull().references(() => usersInCore.id),
  quantityOnHand: numeric('quantity_on_hand', { precision: 12, scale: 3 }).notNull(),
  reorderPoint: numeric('reorder_point', { precision: 12, scale: 3 }).notNull(),
  deliveryStatus: text('delivery_status').default('pending').notNull(),
  attemptCount: integer('attempt_count').default(0).notNull(),
  detectedAt: timestamp('detected_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  sentAt: timestamp('sent_at', { withTimezone: true, mode: 'string' }),
  lastError: text('last_error'),
}, (table) => [
  uniqueIndex('alert_log_event_item_recipient_uq').on(table.eventId, table.itemId, table.recipientUserId),
  index('alert_log_item_detected_idx').on(table.itemId, table.detectedAt),
  check('alert_log_delivery_status_ck', sql`${table.deliveryStatus} in ('pending', 'sent', 'failed')`),
  check('alert_log_quantity_nonnegative_ck', sql`${table.quantityOnHand} >= 0`),
  check('alert_log_reorder_nonnegative_ck', sql`${table.reorderPoint} >= 0`),
  check('alert_log_attempt_count_nonnegative_ck', sql`${table.attemptCount} >= 0`),
]);

export const chatStockView = stockApp.view('v_chat_stock', {
  itemId: uuid('item_id'),
  partName: text('part_name'),
  partNo: text('part_no'),
  barcode: text('barcode'),
  itemType: text('item_type'),
  categoryName: text('category_name'),
  brandName: text('brand_name'),
  quantityOnHand: numeric('quantity_on_hand'),
  reorderPoint: numeric('reorder_point'),
  equivalentGroupId: uuid('equivalent_group_id'),
}).existing();

export const warehouseManagersView = stockApp.view('v_warehouse_managers', {
  warehouseId: uuid('warehouse_id'),
  managerId: uuid('manager_id'),
  email: text('email'),
  name: text('name'),
}).existing();

/** Stores only hashes of opaque access and refresh credentials. */
export const authSessions = stockApp.table('auth_sessions', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => usersInCore.id, { onDelete: 'cascade' }),
  accessTokenHash: text('access_token_hash').notNull().unique(),
  refreshTokenHash: text('refresh_token_hash').notNull().unique(),
  accessExpiresAt: timestamp('access_expires_at', { withTimezone: true, mode: 'string' }).notNull(),
  refreshExpiresAt: timestamp('refresh_expires_at', { withTimezone: true, mode: 'string' }).notNull(),
  revokedAt: timestamp('revoked_at', { withTimezone: true, mode: 'string' }),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
  index('auth_sessions_user_access_expiry_idx').on(table.userId, table.accessExpiresAt),
]);

/** Stores short-lived login lockouts using an HMAC of normalized email. */
export const authLoginAttempts = stockApp.table('auth_login_attempts', {
  emailHash: text('email_hash').notNull(),
  failedAttempts: integer('failed_attempts').default(0).notNull(),
  lockedUntil: timestamp('locked_until', { withTimezone: true, mode: 'string' }),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
  primaryKey({ columns: [table.emailHash], name: 'auth_login_attempts_pkey' }),
  check('auth_login_attempts_nonnegative_ck', sql`${table.failedAttempts} >= 0`),
]);

/** Requisitions (ใบเบิกพัสดุ / ใบยืมอุปกรณ์) */
export const requisitions = stockApp.table('requisitions', {
  id: uuid('id').defaultRandom().primaryKey(),
  requisitionNo: text('requisition_no').notNull().unique(),
  warehouseId: uuid('warehouse_id').notNull().references(() => warehousesInInventory.id),
  borrowerName: text('borrower_name').notNull(),
  department: text('department'),
  reason: text('reason'),
  expectedReturnDate: timestamp('expected_return_date', { withTimezone: true, mode: 'string' }),
  evidencePhotoUrl: text('evidence_photo_url'),
  status: text('status').default('pending').notNull(),
  performedBy: uuid('performed_by').notNull().references(() => usersInCore.id),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
  index('requisitions_borrower_idx').on(table.borrowerName),
  index('requisitions_status_idx').on(table.status),
  check('requisitions_status_ck', sql`${table.status} in ('pending', 'partially_returned', 'completed', 'cancelled')`),
]);

/** Line items in a requisition */
export const requisitionItems = stockApp.table('requisition_items', {
  id: uuid('id').defaultRandom().primaryKey(),
  requisitionId: uuid('requisition_id').notNull().references(() => requisitions.id, { onDelete: 'cascade' }),
  itemId: uuid('item_id').notNull().references(() => itemsInInventory.id),
  quantityIssued: numeric('quantity_issued', { precision: 12, scale: 3 }).notNull(),
  quantityReturned: numeric('quantity_returned', { precision: 12, scale: 3 }).default('0').notNull(),
  quantityConsumed: numeric('quantity_consumed', { precision: 12, scale: 3 }).default('0').notNull(),
  unitCost: numeric('unit_cost', { precision: 14, scale: 2 }).default('0').notNull(),
  status: text('status').default('pending').notNull(),
  movementId: uuid('movement_id'),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
  index('requisition_items_req_idx').on(table.requisitionId),
  index('requisition_items_item_idx').on(table.itemId),
  check('requisition_items_qty_issued_ck', sql`${table.quantityIssued} > 0`),
  check('requisition_items_qty_returned_ck', sql`${table.quantityReturned} >= 0 AND ${table.quantityConsumed} >= 0 AND (${table.quantityReturned} + ${table.quantityConsumed}) <= ${table.quantityIssued}`),
  check('requisition_items_status_ck', sql`${table.status} in ('pending', 'partially_returned', 'completed')`),
]);

/** Return records for requisitions (ประวัติการนำส่งคืนพัสดุ) */
export const returns = stockApp.table('returns', {
  id: uuid('id').defaultRandom().primaryKey(),
  returnNo: text('return_no').notNull().unique(),
  requisitionId: uuid('requisition_id').notNull().references(() => requisitions.id),
  returnerName: text('returner_name').notNull(),
  actualReturnDate: timestamp('actual_return_date', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
  daysDifference: integer('days_difference').default(0).notNull(),
  evidencePhotoUrl: text('evidence_photo_url'),
  receivedBy: uuid('received_by').notNull().references(() => usersInCore.id),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
  index('returns_requisition_idx').on(table.requisitionId),
  index('returns_actual_date_idx').on(table.actualReturnDate),
]);

/** Line items in a return record */
export const returnItems = stockApp.table('return_items', {
  id: uuid('id').defaultRandom().primaryKey(),
  returnId: uuid('return_id').notNull().references(() => returns.id, { onDelete: 'cascade' }),
  requisitionItemId: uuid('requisition_item_id').notNull().references(() => requisitionItems.id),
  itemId: uuid('item_id').notNull().references(() => itemsInInventory.id),
  quantityReturned: numeric('quantity_returned', { precision: 12, scale: 3 }).notNull(),
  condition: text('condition').default('good').notNull(),
  movementId: uuid('movement_id'),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
  index('return_items_return_idx').on(table.returnId),
  index('return_items_req_item_idx').on(table.requisitionItemId),
  check('return_items_qty_ck', sql`${table.quantityReturned} >= 0`),
  check('return_items_condition_ck', sql`${table.condition} in ('good', 'damaged', 'lost')`),
]);

/** Sales records (บิลบันทึกการขายสินค้า) */
export const sales = stockApp.table('sales', {
  id: uuid('id').defaultRandom().primaryKey(),
  saleNo: text('sale_no').notNull().unique(),
  warehouseId: uuid('warehouse_id').notNull().references(() => warehousesInInventory.id),
  customerName: text('customer_name').notNull(),
  customerPhone: text('customer_phone'),
  customerTaxId: text('customer_tax_id'),
  customerAddress: text('customer_address'),
  totalAmount: numeric('total_amount', { precision: 14, scale: 2 }).default('0').notNull(),
  paymentMethod: text('payment_method').default('cash').notNull(),
  soldBy: uuid('sold_by').notNull().references(() => usersInCore.id),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
  index('sales_customer_idx').on(table.customerName),
  index('sales_created_at_idx').on(table.createdAt),
  check('sales_total_amount_ck', sql`${table.totalAmount} >= 0`),
  check('sales_payment_method_ck', sql`${table.paymentMethod} in ('cash', 'transfer', 'credit')`),
]);

/** Line items in a sale */
export const saleItems = stockApp.table('sale_items', {
  id: uuid('id').defaultRandom().primaryKey(),
  saleId: uuid('sale_id').notNull().references(() => sales.id, { onDelete: 'cascade' }),
  itemId: uuid('item_id').notNull().references(() => itemsInInventory.id),
  quantity: numeric('quantity', { precision: 12, scale: 3 }).notNull(),
  unitPrice: numeric('unit_price', { precision: 14, scale: 2 }).notNull(),
  subtotal: numeric('subtotal', { precision: 14, scale: 2 }).notNull(),
  movementId: uuid('movement_id'),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
  index('sale_items_sale_idx').on(table.saleId),
  index('sale_items_item_idx').on(table.itemId),
  check('sale_items_qty_ck', sql`${table.quantity} > 0`),
  check('sale_items_unit_price_ck', sql`${table.unitPrice} >= 0`),
  check('sale_items_subtotal_ck', sql`${table.subtotal} >= 0`),
]);

