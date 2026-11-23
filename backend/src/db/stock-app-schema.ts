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
