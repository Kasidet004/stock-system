import { pgTable, pgSchema, uniqueIndex, foreignKey, unique, uuid, bigint, date, timestamp, text, integer, boolean, index, check, char, time, numeric, varchar, jsonb, inet, primaryKey } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

export const inventory = pgSchema("inventory");
export const procurement = pgSchema("procurement");
export const core = pgSchema("core");
export const audit_severityInCore = core.enum("audit_severity", ['info', 'warning', 'critical'])
export const employment_statusInCore = core.enum("employment_status", ['active', 'on_leave', 'resigned', 'terminated'])
export const employment_typeInCore = core.enum("employment_type", ['full_time', 'part_time', 'contractor', 'intern'])
export const invite_statusInCore = core.enum("invite_status", ['pending', 'accepted', 'revoked', 'expired'])
export const notification_channelInCore = core.enum("notification_channel", ['in_app', 'email', 'push'])
export const notification_typeInCore = core.enum("notification_type", ['info', 'success', 'warning', 'error', 'reminder', 'update'])
export const permission_actionInCore = core.enum("permission_action", ['create', 'read', 'update', 'delete', 'approve', 'export', 'revise'])
export const permission_domainInCore = core.enum("permission_domain", ['field', 'office', 'shared'])
export const reminder_priorityInCore = core.enum("reminder_priority", ['low', 'medium', 'high', 'urgent'])
export const reminder_recurrenceInCore = core.enum("reminder_recurrence", ['none', 'daily', 'weekly', 'monthly', 'yearly'])
export const reminder_statusInCore = core.enum("reminder_status", ['pending', 'snoozed', 'done', 'dismissed'])
export const user_access_scopeInCore = core.enum("user_access_scope", ['field_only', 'office_only', 'hybrid'])
export const borrow_statusInInventory = inventory.enum("borrow_status", ['borrowed', 'partially_returned', 'returned', 'overdue'])
export const item_tracking_typeInInventory = inventory.enum("item_tracking_type", ['none', 'by_lot', 'by_serial'])
export const item_unit_statusInInventory = inventory.enum("item_unit_status", ['in_stock', 'borrowed', 'issued', 'sold', 'maintenance', 'retired'])
export const movement_reference_typeInInventory = inventory.enum("movement_reference_type", ['job_part', 'manual', 'purchase_order_line', 'sales_line', 'requisition', 'borrow_record', 'purchase_receipt', 'stock_transfer', 'stock_adjustment', 'supplier_return', 'stock_disposal', 'stock_count'])
export const movement_typeInInventory = inventory.enum("movement_type", ['receipt', 'issue', 'return', 'adjustment', 'sale', 'transfer_out', 'transfer_in', 'borrow_out', 'borrow_return', 'sales_return', 'supplier_return', 'disposal'])
export const pending_receipt_sourceInInventory = inventory.enum("pending_receipt_source", ['quotation', 'store_order'])
export const pending_receipt_statusInInventory = inventory.enum("pending_receipt_status", ['pending', 'partially_received', 'received', 'cancelled'])
export const purchase_receipt_statusInInventory = inventory.enum("purchase_receipt_status", ['draft', 'completed', 'cancelled'])
export const requisition_statusInInventory = inventory.enum("requisition_status", ['draft', 'pending', 'approved', 'rejected', 'issued'])
export const reservation_reference_typeInInventory = inventory.enum("reservation_reference_type", ['work_order'])
export const stock_adjustment_statusInInventory = inventory.enum("stock_adjustment_status", ['draft', 'approved', 'cancelled'])
export const stock_count_statusInInventory = inventory.enum("stock_count_status", ['draft', 'counting', 'submitted', 'approved', 'cancelled'])
export const stock_disposal_statusInInventory = inventory.enum("stock_disposal_status", ['draft', 'approved', 'cancelled'])
export const stock_reservation_statusInInventory = inventory.enum("stock_reservation_status", ['active', 'released', 'consumed'])
export const stock_transfer_statusInInventory = inventory.enum("stock_transfer_status", ['draft', 'in_transit', 'completed', 'cancelled'])
export const supplier_return_statusInInventory = inventory.enum("supplier_return_status", ['draft', 'completed', 'cancelled'])
export const warehouse_statusInInventory = inventory.enum("warehouse_status", ['active', 'inactive'])
export const po_statusInProcurement = procurement.enum("po_status", ['draft', 'sent', 'confirmed', 'partially_received', 'received', 'cancelled'])
export const rfq_statusInProcurement = procurement.enum("rfq_status", ['draft', 'sent', 'receiving', 'closed', 'awarded', 'cancelled'])
export const supplier_quote_statusInProcurement = procurement.enum("supplier_quote_status", ['pending', 'submitted', 'reviewed', 'awarded', 'rejected'])
export const supplier_statusInProcurement = procurement.enum("supplier_status", ['active', 'inactive'])


export const employeesInCore = core.table("employees", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	user_id: uuid().notNull(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	employee_code: bigint({ mode: "number" }),
	start_date: date(),
	employment_type: employment_typeInCore(),
	employment_status: employment_statusInCore().default('active').notNull(),
	end_date: date(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	uniqueIndex("idx_employees_employee_code").using("btree", table.employee_code.asc().nullsLast().op("int8_ops")).where(sql`(employee_code IS NOT NULL)`),
	foreignKey({
			columns: [table.user_id],
			foreignColumns: [usersInCore.id],
			name: "employees_user_id_fkey"
		}).onDelete("restrict"),
	unique("employees_user_id_unique").on(table.user_id),
]);

export const modulesInCore = core.table("modules", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	code: text().notNull(),
	name: text().notNull(),
	description: text(),
	sort_order: integer().default(0).notNull(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	created_by: uuid(),
}, (table) => [
	uniqueIndex("idx_modules_code").using("btree", table.code.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.created_by],
			foreignColumns: [usersInCore.id],
			name: "modules_created_by_fkey"
		}),
]);

export const notification_preferencesInCore = core.table("notification_preferences", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	user_id: uuid().notNull(),
	module_id: uuid().notNull(),
	channel: notification_channelInCore().notNull(),
	is_enabled: boolean().default(true).notNull(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	uniqueIndex("idx_notification_prefs_user_module_channel").using("btree", table.user_id.asc().nullsLast().op("enum_ops"), table.module_id.asc().nullsLast().op("uuid_ops"), table.channel.asc().nullsLast().op("enum_ops")),
	foreignKey({
			columns: [table.module_id],
			foreignColumns: [modulesInCore.id],
			name: "notification_preferences_module_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.user_id],
			foreignColumns: [usersInCore.id],
			name: "notification_preferences_user_id_fkey"
		}).onDelete("cascade"),
]);

export const notificationsInCore = core.table("notifications", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	user_id: uuid().notNull(),
	module_id: uuid(),
	title: text().notNull(),
	message: text().notNull(),
	type: notification_typeInCore().default('info').notNull(),
	is_read: boolean().default(false).notNull(),
	link: text(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	created_by: uuid(),
}, (table) => [
	index("idx_notifications_user_id").using("btree", table.user_id.asc().nullsLast().op("uuid_ops")),
	index("idx_notifications_user_is_read").using("btree", table.user_id.asc().nullsLast().op("bool_ops"), table.is_read.asc().nullsLast().op("bool_ops")),
	foreignKey({
			columns: [table.created_by],
			foreignColumns: [usersInCore.id],
			name: "notifications_created_by_fkey"
		}),
	foreignKey({
			columns: [table.module_id],
			foreignColumns: [modulesInCore.id],
			name: "notifications_module_id_fkey"
		}),
	foreignKey({
			columns: [table.user_id],
			foreignColumns: [usersInCore.id],
			name: "notifications_user_id_fkey"
		}).onDelete("cascade"),
]);

export const organizationInCore = core.table("organization", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	legal_name: text().notNull(),
	display_name: text().notNull(),
	tagline: text(),
	industry: text(),
	tax_id: text(),
	currency: char({ length: 3 }).default('USD').notNull(),
	timezone: text(),
	date_format: text(),
	fiscal_year_start: date(),
	logo_url: text(),
	address: text(),
	city: text(),
	state: text(),
	postal_code: text(),
	country: text(),
	phone: text(),
	email: text(),
	website: text(),
	payment_terms: text(),
	singleton: boolean().default(true).notNull(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	created_by: uuid(),
}, (table) => [
	foreignKey({
			columns: [table.created_by],
			foreignColumns: [usersInCore.id],
			name: "organization_created_by_fkey"
		}),
	unique("uq_organization_singleton").on(table.singleton),
	check("chk_organization_singleton_true", sql`singleton = true`),
]);

export const permissionsInCore = core.table("permissions", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	module_id: uuid().notNull(),
	action: permission_actionInCore().notNull(),
	code: text().notNull(),
	description: text(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	created_by: uuid(),
	domain: permission_domainInCore().default('shared').notNull(),
}, (table) => [
	uniqueIndex("idx_permissions_code").using("btree", table.code.asc().nullsLast().op("text_ops")),
	uniqueIndex("idx_permissions_module_action").using("btree", table.module_id.asc().nullsLast().op("uuid_ops"), table.action.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.created_by],
			foreignColumns: [usersInCore.id],
			name: "permissions_created_by_fkey"
		}),
	foreignKey({
			columns: [table.module_id],
			foreignColumns: [modulesInCore.id],
			name: "permissions_module_id_fkey"
		}).onDelete("cascade"),
]);

export const rolesInCore = core.table("roles", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	name: text().notNull(),
	description: text(),
	is_system_role: boolean().default(false).notNull(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	created_by: uuid(),
	department_id: uuid(),
}, (table) => [
	uniqueIndex("idx_roles_department_name").using("btree", sql`department_id`, sql`lower(name)`).where(sql`(is_system_role = false)`),
	uniqueIndex("idx_roles_system_name").using("btree", sql`lower(name)`).where(sql`(is_system_role = true)`),
	foreignKey({
			columns: [table.created_by],
			foreignColumns: [usersInCore.id],
			name: "roles_created_by_fkey"
		}),
	foreignKey({
			columns: [table.department_id],
			foreignColumns: [departmentsInCore.id],
			name: "roles_department_id_fkey"
		}).onDelete("restrict"),
]);

export const remindersInCore = core.table("reminders", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	created_by: uuid().notNull(),
	title: text().notNull(),
	description: text(),
	due_date: date().notNull(),
	due_time: time(),
	priority: reminder_priorityInCore().default('medium').notNull(),
	status: reminder_statusInCore().default('pending').notNull(),
	recurrence: reminder_recurrenceInCore().default('none').notNull(),
	snoozed_until: timestamp({ withTimezone: true, mode: 'string' }),
	completed_at: timestamp({ withTimezone: true, mode: 'string' }),
	notify_via_app: boolean().default(true).notNull(),
	module_id: uuid(),
	entity_name: text(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_reminders_created_by_due_date").using("btree", table.created_by.asc().nullsLast().op("date_ops"), table.due_date.asc().nullsLast().op("date_ops")),
	index("idx_reminders_created_by_status").using("btree", table.created_by.asc().nullsLast().op("enum_ops"), table.status.asc().nullsLast().op("enum_ops")),
	foreignKey({
			columns: [table.created_by],
			foreignColumns: [usersInCore.id],
			name: "reminders_created_by_fkey"
		}),
	foreignKey({
			columns: [table.module_id],
			foreignColumns: [modulesInCore.id],
			name: "reminders_module_id_fkey"
		}),
	check("chk_reminders_done_has_completed_at", sql`(status <> 'done'::core.reminder_status) OR (completed_at IS NOT NULL)`),
	check("chk_reminders_snoozed_has_until", sql`(status <> 'snoozed'::core.reminder_status) OR (snoozed_until IS NOT NULL)`),
]);

export const user_accountsInCore = core.table("user_accounts", {
	user_id: uuid().primaryKey().notNull(),
	username: text().notNull(),
	password_hash: text(),
	external_subject: text(),
	last_login_at: timestamp({ withTimezone: true, mode: 'string' }),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	uniqueIndex("idx_user_accounts_external_subject").using("btree", table.external_subject.asc().nullsLast().op("text_ops")).where(sql`(external_subject IS NOT NULL)`),
	uniqueIndex("idx_user_accounts_username_lower").using("btree", sql`lower(username)`),
	foreignKey({
			columns: [table.user_id],
			foreignColumns: [usersInCore.id],
			name: "user_accounts_user_id_fkey"
		}).onDelete("cascade"),
]);

export const user_invitesInCore = core.table("user_invites", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	email: text().notNull(),
	role_id: uuid(),
	token: text().notNull(),
	status: invite_statusInCore().default('pending').notNull(),
	invited_by: uuid().notNull(),
	accepted_user_id: uuid(),
	expires_at: timestamp({ withTimezone: true, mode: 'string' }),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_user_invites_email").using("btree", table.email.asc().nullsLast().op("text_ops")),
	uniqueIndex("idx_user_invites_token").using("btree", table.token.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.accepted_user_id],
			foreignColumns: [usersInCore.id],
			name: "user_invites_accepted_user_id_fkey"
		}),
	foreignKey({
			columns: [table.invited_by],
			foreignColumns: [usersInCore.id],
			name: "user_invites_invited_by_fkey"
		}),
	foreignKey({
			columns: [table.role_id],
			foreignColumns: [rolesInCore.id],
			name: "user_invites_role_id_fkey"
		}),
]);

export const user_profilesInCore = core.table("user_profiles", {
	user_id: uuid().primaryKey().notNull(),
	first_name: text(),
	last_name: text(),
	email: text(),
	phone: text(),
	avatar_path: text(),
	address: text(),
	city: text(),
	country: text(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	uniqueIndex("idx_user_profiles_email_lower").using("btree", sql`lower(email)`).where(sql`(email IS NOT NULL)`),
	foreignKey({
			columns: [table.user_id],
			foreignColumns: [usersInCore.id],
			name: "user_profiles_user_id_fkey"
		}).onDelete("cascade"),
]);

export const usersInCore = core.table("users", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	external_subject: text(),
	name: text(),
	email: text(),
	phone: text(),
	profile: text(),
	is_active: boolean().default(true).notNull(),
	last_login_at: timestamp({ withTimezone: true, mode: 'string' }),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	password_hash: text(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	employee_code: bigint({ mode: "number" }),
	department: text(),
	address: text(),
	city: text(),
	country: text(),
	start_date: date(),
	employment_type: employment_typeInCore(),
	username: text(),
	access_scope: user_access_scopeInCore(),
	department_id: uuid(),
}, (table) => [
	uniqueIndex("idx_users_email_lower").using("btree", sql`lower(email)`).where(sql`(email IS NOT NULL)`),
	uniqueIndex("idx_users_employee_code").using("btree", table.employee_code.asc().nullsLast().op("int8_ops")).where(sql`(employee_code IS NOT NULL)`),
	uniqueIndex("idx_users_external_subject").using("btree", table.external_subject.asc().nullsLast().op("text_ops")),
	uniqueIndex("idx_users_username_lower").using("btree", sql`lower(username)`),
	foreignKey({
			columns: [table.department_id],
			foreignColumns: [departmentsInCore.id],
			name: "users_department_id_fkey"
		}).onDelete("restrict"),
]);

export const borrow_linesInInventory = inventory.table("borrow_lines", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	borrow_id: uuid().notNull(),
	item_id: uuid().notNull(),
	lot_id: uuid(),
	item_unit_id: uuid(),
	quantity: numeric({ precision: 12, scale:  3 }).notNull(),
	quantity_returned: numeric({ precision: 12, scale:  3 }).default('0').notNull(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	warehouse_id: uuid().notNull(),
	location_id: uuid(),
}, (table) => [
	index("idx_inventory_borrow_lines_borrow_id").using("btree", table.borrow_id.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.borrow_id],
			foreignColumns: [borrow_recordsInInventory.id],
			name: "borrow_lines_borrow_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.item_id],
			foreignColumns: [itemsInInventory.id],
			name: "borrow_lines_item_id_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.item_unit_id],
			foreignColumns: [item_unitsInInventory.id],
			name: "borrow_lines_item_unit_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.warehouse_id, table.location_id],
			foreignColumns: [warehouse_locationsInInventory.id, warehouse_locationsInInventory.warehouse_id],
			name: "borrow_lines_location_fkey"
		}),
	foreignKey({
			columns: [table.lot_id],
			foreignColumns: [item_lotsInInventory.id],
			name: "borrow_lines_lot_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.warehouse_id],
			foreignColumns: [warehousesInInventory.id],
			name: "borrow_lines_warehouse_id_fkey"
		}),
	check("chk_borrow_lines_returned_not_exceed", sql`quantity_returned <= quantity`),
	check("chk_borrow_lines_lot_or_unit", sql`((lot_id IS NOT NULL) AND (item_unit_id IS NULL)) OR ((lot_id IS NULL) AND (item_unit_id IS NOT NULL)) OR ((lot_id IS NULL) AND (item_unit_id IS NULL))`),
]);

export const borrow_recordsInInventory = inventory.table("borrow_records", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	borrow_no: text().notNull(),
	borrower_id: uuid().notNull(),
	borrowed_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	due_date: date().notNull(),
	status: borrow_statusInInventory().default('borrowed').notNull(),
	approved_by: uuid(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	created_by: uuid(),
}, (table) => [
	uniqueIndex("idx_inventory_borrow_records_no").using("btree", table.borrow_no.asc().nullsLast().op("text_ops")),
	index("idx_inventory_borrow_records_status_due").using("btree", table.status.asc().nullsLast().op("date_ops"), table.due_date.asc().nullsLast().op("date_ops")),
	foreignKey({
			columns: [table.approved_by],
			foreignColumns: [usersInCore.id],
			name: "borrow_records_approved_by_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.borrower_id],
			foreignColumns: [usersInCore.id],
			name: "borrow_records_borrower_id_fkey"
		}),
	foreignKey({
			columns: [table.created_by],
			foreignColumns: [usersInCore.id],
			name: "borrow_records_created_by_fkey"
		}),
]);

export const borrow_returnsInInventory = inventory.table("borrow_returns", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	borrow_line_id: uuid().notNull(),
	quantity: numeric({ precision: 12, scale:  3 }).notNull(),
	condition_on_return: text(),
	received_by: uuid(),
	returned_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	notes: text(),
	location_id: uuid(),
}, (table) => [
	index("idx_inventory_borrow_returns_borrow_line_id").using("btree", table.borrow_line_id.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.borrow_line_id],
			foreignColumns: [borrow_linesInInventory.id],
			name: "borrow_returns_borrow_line_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.location_id],
			foreignColumns: [warehouse_locationsInInventory.id],
			name: "borrow_returns_location_id_fkey"
		}),
	foreignKey({
			columns: [table.received_by],
			foreignColumns: [usersInCore.id],
			name: "borrow_returns_received_by_fkey"
		}),
	check("borrow_returns_quantity_check", sql`quantity > (0)::numeric`),
]);

export const brandsInInventory = inventory.table("brands", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	name: text().notNull(),
	abbreviation: text().notNull(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	created_by: uuid(),
	description: text(),
	image_url: text(),
	url: text(),
}, (table) => [
	uniqueIndex("uq_brands_abbreviation").using("btree", table.abbreviation.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.created_by],
			foreignColumns: [usersInCore.id],
			name: "brands_created_by_fkey"
		}),
]);

export const companiesInInventory = inventory.table("companies", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	name: text().notNull(),
	tax_id: text(),
	address: text(),
	is_active: boolean().default(true).notNull(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	code: text(),
	barcode_letter: char({ length: 1 }),
	description: text(),
	image_url: varchar({ length: 255 }),
	logo_url: varchar({ length: 255 }),
}, (table) => [
	uniqueIndex("idx_inventory_companies_name").using("btree", table.name.asc().nullsLast().op("text_ops")),
	unique("uq_companies_barcode_letter").on(table.barcode_letter),
	unique("uq_companies_code").on(table.code),
]);

export const purchase_receiptsInInventory = inventory.table("purchase_receipts", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	receipt_no: text().notNull(),
	supplier_id: uuid(),
	po_id: uuid(),
	received_date: date().default(sql`CURRENT_DATE`).notNull(),
	status: purchase_receipt_statusInInventory().default('draft').notNull(),
	created_by: uuid().notNull(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	uniqueIndex("idx_inventory_purchase_receipts_no").using("btree", table.receipt_no.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.created_by],
			foreignColumns: [usersInCore.id],
			name: "purchase_receipts_created_by_fkey"
		}),
	foreignKey({
			columns: [table.po_id],
			foreignColumns: [purchase_ordersInProcurement.id],
			name: "purchase_receipts_po_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.supplier_id],
			foreignColumns: [suppliersInProcurement.id],
			name: "purchase_receipts_supplier_id_fkey"
		}).onDelete("set null"),
]);

export const purchase_receipt_linesInInventory = inventory.table("purchase_receipt_lines", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	receipt_id: uuid().notNull(),
	item_id: uuid().notNull(),
	lot_id: uuid(),
	quantity: numeric({ precision: 12, scale:  3 }).notNull(),
	unit_cost: numeric({ precision: 14, scale:  2 }).notNull(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	warehouse_id: uuid().notNull(),
	location_id: uuid(),
	po_line_id: uuid(),
}, (table) => [
	index("idx_inventory_purchase_receipt_lines_po_line_id").using("btree", table.po_line_id.asc().nullsLast().op("uuid_ops")).where(sql`(po_line_id IS NOT NULL)`),
	index("idx_inventory_purchase_receipt_lines_receipt_id").using("btree", table.receipt_id.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.item_id],
			foreignColumns: [itemsInInventory.id],
			name: "purchase_receipt_lines_item_id_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.warehouse_id, table.location_id],
			foreignColumns: [warehouse_locationsInInventory.id, warehouse_locationsInInventory.warehouse_id],
			name: "purchase_receipt_lines_location_fkey"
		}),
	foreignKey({
			columns: [table.lot_id],
			foreignColumns: [item_lotsInInventory.id],
			name: "purchase_receipt_lines_lot_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.po_line_id],
			foreignColumns: [purchase_order_linesInProcurement.id],
			name: "purchase_receipt_lines_po_line_id_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.receipt_id],
			foreignColumns: [purchase_receiptsInInventory.id],
			name: "purchase_receipt_lines_receipt_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.warehouse_id],
			foreignColumns: [warehousesInInventory.id],
			name: "purchase_receipt_lines_warehouse_id_fkey"
		}),
]);

export const requisition_linesInInventory = inventory.table("requisition_lines", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	requisition_id: uuid().notNull(),
	item_id: uuid().notNull(),
	warehouse_id: uuid().notNull(),
	lot_id: uuid(),
	quantity_requested: numeric({ precision: 12, scale:  3 }).notNull(),
	quantity_issued: numeric({ precision: 12, scale:  3 }).default('0').notNull(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	quantity_returned: numeric({ precision: 12, scale:  3 }).default('0').notNull(),
	location_id: uuid(),
	issued_by: uuid(),
	returned_by: uuid(),
}, (table) => [
	index("idx_inventory_requisition_lines_requisition_id").using("btree", table.requisition_id.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.issued_by],
			foreignColumns: [usersInCore.id],
			name: "requisition_lines_issued_by_fkey"
		}),
	foreignKey({
			columns: [table.item_id],
			foreignColumns: [itemsInInventory.id],
			name: "requisition_lines_item_id_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.warehouse_id, table.location_id],
			foreignColumns: [warehouse_locationsInInventory.id, warehouse_locationsInInventory.warehouse_id],
			name: "requisition_lines_location_fkey"
		}),
	foreignKey({
			columns: [table.lot_id],
			foreignColumns: [item_lotsInInventory.id],
			name: "requisition_lines_lot_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.requisition_id],
			foreignColumns: [requisitionsInInventory.id],
			name: "requisition_lines_requisition_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.returned_by],
			foreignColumns: [usersInCore.id],
			name: "requisition_lines_returned_by_fkey"
		}),
	foreignKey({
			columns: [table.warehouse_id],
			foreignColumns: [warehousesInInventory.id],
			name: "requisition_lines_warehouse_id_fkey"
		}).onDelete("restrict"),
	check("chk_requisition_lines_issued_not_exceed", sql`quantity_issued <= quantity_requested`),
	check("chk_requisition_lines_returned_not_exceed", sql`quantity_returned <= quantity_issued`),
]);

export const stock_adjustmentsInInventory = inventory.table("stock_adjustments", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	adjustment_no: text().notNull(),
	reason: text().notNull(),
	adjusted_by: uuid().notNull(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	status: stock_adjustment_statusInInventory().default('draft').notNull(),
	approved_by: uuid(),
	approved_at: timestamp({ withTimezone: true, mode: 'string' }),
}, (table) => [
	uniqueIndex("idx_inventory_stock_adjustments_no").using("btree", table.adjustment_no.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.adjusted_by],
			foreignColumns: [usersInCore.id],
			name: "stock_adjustments_adjusted_by_fkey"
		}),
	foreignKey({
			columns: [table.approved_by],
			foreignColumns: [usersInCore.id],
			name: "stock_adjustments_approved_by_fkey"
		}),
	check("chk_stock_adjustments_approved_has_approver", sql`(status <> 'approved'::inventory.stock_adjustment_status) OR (approved_by IS NOT NULL)`),
]);

export const stock_adjustment_linesInInventory = inventory.table("stock_adjustment_lines", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	adjustment_id: uuid().notNull(),
	item_id: uuid().notNull(),
	lot_id: uuid(),
	item_unit_id: uuid(),
	quantity_before: numeric({ precision: 12, scale:  3 }).notNull(),
	quantity_after: numeric({ precision: 12, scale:  3 }).notNull(),
	difference: numeric({ precision: 12, scale:  3 }).generatedAlwaysAs(sql`(quantity_after - quantity_before)`),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	warehouse_id: uuid().notNull(),
	location_id: uuid(),
}, (table) => [
	index("idx_inventory_stock_adjustment_lines_adjustment_id").using("btree", table.adjustment_id.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.adjustment_id],
			foreignColumns: [stock_adjustmentsInInventory.id],
			name: "stock_adjustment_lines_adjustment_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.item_id],
			foreignColumns: [itemsInInventory.id],
			name: "stock_adjustment_lines_item_id_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.item_unit_id],
			foreignColumns: [item_unitsInInventory.id],
			name: "stock_adjustment_lines_item_unit_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.warehouse_id, table.location_id],
			foreignColumns: [warehouse_locationsInInventory.id, warehouse_locationsInInventory.warehouse_id],
			name: "stock_adjustment_lines_location_fkey"
		}),
	foreignKey({
			columns: [table.lot_id],
			foreignColumns: [item_lotsInInventory.id],
			name: "stock_adjustment_lines_lot_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.warehouse_id],
			foreignColumns: [warehousesInInventory.id],
			name: "stock_adjustment_lines_warehouse_id_fkey"
		}),
]);

export const stock_countsInInventory = inventory.table("stock_counts", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	count_no: text().notNull(),
	warehouse_id: uuid().notNull(),
	location_id: uuid(),
	status: stock_count_statusInInventory().default('draft').notNull(),
	notes: text(),
	created_by: uuid().notNull(),
	started_at: timestamp({ withTimezone: true, mode: 'string' }),
	submitted_at: timestamp({ withTimezone: true, mode: 'string' }),
	approved_by: uuid(),
	approved_at: timestamp({ withTimezone: true, mode: 'string' }),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	uniqueIndex("idx_inventory_stock_counts_no").using("btree", table.count_no.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.approved_by],
			foreignColumns: [usersInCore.id],
			name: "stock_counts_approved_by_fkey"
		}),
	foreignKey({
			columns: [table.created_by],
			foreignColumns: [usersInCore.id],
			name: "stock_counts_created_by_fkey"
		}),
	foreignKey({
			columns: [table.warehouse_id, table.location_id],
			foreignColumns: [warehouse_locationsInInventory.id, warehouse_locationsInInventory.warehouse_id],
			name: "stock_counts_location_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.warehouse_id],
			foreignColumns: [warehousesInInventory.id],
			name: "stock_counts_warehouse_id_fkey"
		}).onDelete("restrict"),
	check("chk_stock_counts_approved_has_approver", sql`(status <> 'approved'::inventory.stock_count_status) OR (approved_by IS NOT NULL)`),
]);

export const stock_count_linesInInventory = inventory.table("stock_count_lines", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	count_id: uuid().notNull(),
	item_id: uuid().notNull(),
	lot_id: uuid(),
	location_id: uuid().notNull(),
	quantity_system: numeric({ precision: 12, scale:  3 }).default('0').notNull(),
	quantity_counted: numeric({ precision: 12, scale:  3 }),
	variance: numeric({ precision: 12, scale:  3 }).generatedAlwaysAs(sql`(quantity_counted - quantity_system)`),
	notes: text(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_inventory_stock_count_lines_count_id").using("btree", table.count_id.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.count_id],
			foreignColumns: [stock_countsInInventory.id],
			name: "stock_count_lines_count_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.item_id],
			foreignColumns: [itemsInInventory.id],
			name: "stock_count_lines_item_id_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.location_id],
			foreignColumns: [warehouse_locationsInInventory.id],
			name: "stock_count_lines_location_id_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.lot_id],
			foreignColumns: [item_lotsInInventory.id],
			name: "stock_count_lines_lot_id_fkey"
		}).onDelete("restrict"),
	unique("uq_stock_count_lines_key").on(table.count_id, table.item_id, table.location_id, table.lot_id),
	check("chk_stock_count_lines_counted_nonnegative", sql`(quantity_counted IS NULL) OR (quantity_counted >= (0)::numeric)`),
]);

export const stock_disposalsInInventory = inventory.table("stock_disposals", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	disposal_no: text().notNull(),
	reason: text().notNull(),
	status: stock_disposal_statusInInventory().default('draft').notNull(),
	notes: text(),
	created_by: uuid().notNull(),
	approved_by: uuid(),
	approved_at: timestamp({ withTimezone: true, mode: 'string' }),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	uniqueIndex("idx_inventory_stock_disposals_no").using("btree", table.disposal_no.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.approved_by],
			foreignColumns: [usersInCore.id],
			name: "stock_disposals_approved_by_fkey"
		}),
	foreignKey({
			columns: [table.created_by],
			foreignColumns: [usersInCore.id],
			name: "stock_disposals_created_by_fkey"
		}),
	check("chk_stock_disposals_approved_has_approver", sql`(status <> 'approved'::inventory.stock_disposal_status) OR (approved_by IS NOT NULL)`),
]);

export const stock_disposal_linesInInventory = inventory.table("stock_disposal_lines", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	disposal_id: uuid().notNull(),
	item_id: uuid().notNull(),
	lot_id: uuid(),
	warehouse_id: uuid().notNull(),
	location_id: uuid(),
	quantity: numeric({ precision: 12, scale:  3 }).notNull(),
	notes: text(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_inventory_stock_disposal_lines_disposal_id").using("btree", table.disposal_id.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.disposal_id],
			foreignColumns: [stock_disposalsInInventory.id],
			name: "stock_disposal_lines_disposal_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.item_id],
			foreignColumns: [itemsInInventory.id],
			name: "stock_disposal_lines_item_id_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.warehouse_id, table.location_id],
			foreignColumns: [warehouse_locationsInInventory.id, warehouse_locationsInInventory.warehouse_id],
			name: "stock_disposal_lines_location_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.lot_id],
			foreignColumns: [item_lotsInInventory.id],
			name: "stock_disposal_lines_lot_id_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.warehouse_id],
			foreignColumns: [warehousesInInventory.id],
			name: "stock_disposal_lines_warehouse_id_fkey"
		}).onDelete("restrict"),
	check("chk_stock_disposal_lines_quantity_positive", sql`quantity > (0)::numeric`),
]);

export const stock_reservationsInInventory = inventory.table("stock_reservations", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	item_id: uuid().notNull(),
	warehouse_id: uuid().notNull(),
	lot_id: uuid(),
	quantity: numeric({ precision: 12, scale:  3 }).notNull(),
	reference_type: reservation_reference_typeInInventory().notNull(),
	reference_id: uuid().notNull(),
	status: stock_reservation_statusInInventory().default('active').notNull(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_inventory_stock_reservations_reference").using("btree", table.reference_type.asc().nullsLast().op("uuid_ops"), table.reference_id.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.item_id],
			foreignColumns: [itemsInInventory.id],
			name: "stock_reservations_item_id_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.lot_id],
			foreignColumns: [item_lotsInInventory.id],
			name: "stock_reservations_lot_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.warehouse_id],
			foreignColumns: [warehousesInInventory.id],
			name: "stock_reservations_warehouse_id_fkey"
		}).onDelete("restrict"),
]);

export const stock_transfersInInventory = inventory.table("stock_transfers", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	transfer_no: text().notNull(),
	from_warehouse_id: uuid().notNull(),
	to_warehouse_id: uuid().notNull(),
	status: stock_transfer_statusInInventory().default('draft').notNull(),
	transferred_by: uuid().notNull(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	uniqueIndex("idx_inventory_stock_transfers_no").using("btree", table.transfer_no.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.from_warehouse_id],
			foreignColumns: [warehousesInInventory.id],
			name: "stock_transfers_from_warehouse_id_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.to_warehouse_id],
			foreignColumns: [warehousesInInventory.id],
			name: "stock_transfers_to_warehouse_id_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.transferred_by],
			foreignColumns: [usersInCore.id],
			name: "stock_transfers_transferred_by_fkey"
		}),
	check("chk_stock_transfers_different_warehouse", sql`from_warehouse_id <> to_warehouse_id`),
]);

export const stock_transfer_linesInInventory = inventory.table("stock_transfer_lines", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	transfer_id: uuid().notNull(),
	item_id: uuid().notNull(),
	lot_id: uuid(),
	quantity: numeric({ precision: 12, scale:  3 }).notNull(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	from_location_id: uuid(),
	to_location_id: uuid(),
}, (table) => [
	index("idx_inventory_stock_transfer_lines_transfer_id").using("btree", table.transfer_id.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.from_location_id],
			foreignColumns: [warehouse_locationsInInventory.id],
			name: "stock_transfer_lines_from_location_id_fkey"
		}),
	foreignKey({
			columns: [table.item_id],
			foreignColumns: [itemsInInventory.id],
			name: "stock_transfer_lines_item_id_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.lot_id],
			foreignColumns: [item_lotsInInventory.id],
			name: "stock_transfer_lines_lot_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.to_location_id],
			foreignColumns: [warehouse_locationsInInventory.id],
			name: "stock_transfer_lines_to_location_id_fkey"
		}),
	foreignKey({
			columns: [table.transfer_id],
			foreignColumns: [stock_transfersInInventory.id],
			name: "stock_transfer_lines_transfer_id_fkey"
		}).onDelete("cascade"),
]);

export const supplier_returnsInInventory = inventory.table("supplier_returns", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	return_no: text().notNull(),
	supplier_id: uuid().notNull(),
	purchase_receipt_id: uuid(),
	status: supplier_return_statusInInventory().default('draft').notNull(),
	reason: text().notNull(),
	notes: text(),
	created_by: uuid().notNull(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	uniqueIndex("idx_inventory_supplier_returns_no").using("btree", table.return_no.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.created_by],
			foreignColumns: [usersInCore.id],
			name: "supplier_returns_created_by_fkey"
		}),
	foreignKey({
			columns: [table.purchase_receipt_id],
			foreignColumns: [purchase_receiptsInInventory.id],
			name: "supplier_returns_purchase_receipt_id_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.supplier_id],
			foreignColumns: [suppliersInProcurement.id],
			name: "supplier_returns_supplier_id_fkey"
		}).onDelete("restrict"),
]);

export const supplier_return_linesInInventory = inventory.table("supplier_return_lines", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	supplier_return_id: uuid().notNull(),
	item_id: uuid().notNull(),
	lot_id: uuid(),
	warehouse_id: uuid().notNull(),
	location_id: uuid(),
	quantity: numeric({ precision: 12, scale:  3 }).notNull(),
	receipt_line_id: uuid(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_inventory_supplier_return_lines_receipt_line_id").using("btree", table.receipt_line_id.asc().nullsLast().op("uuid_ops")).where(sql`(receipt_line_id IS NOT NULL)`),
	index("idx_inventory_supplier_return_lines_return_id").using("btree", table.supplier_return_id.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.item_id],
			foreignColumns: [itemsInInventory.id],
			name: "supplier_return_lines_item_id_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.warehouse_id, table.location_id],
			foreignColumns: [warehouse_locationsInInventory.id, warehouse_locationsInInventory.warehouse_id],
			name: "supplier_return_lines_location_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.lot_id],
			foreignColumns: [item_lotsInInventory.id],
			name: "supplier_return_lines_lot_id_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.receipt_line_id],
			foreignColumns: [purchase_receipt_linesInInventory.id],
			name: "supplier_return_lines_receipt_line_id_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.supplier_return_id],
			foreignColumns: [supplier_returnsInInventory.id],
			name: "supplier_return_lines_return_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.warehouse_id],
			foreignColumns: [warehousesInInventory.id],
			name: "supplier_return_lines_warehouse_id_fkey"
		}).onDelete("restrict"),
	check("chk_supplier_return_lines_quantity_positive", sql`quantity > (0)::numeric`),
]);

export const item_unitsInInventory = inventory.table("item_units", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	item_id: uuid().notNull(),
	serial_no: text().notNull(),
	status: item_unit_statusInInventory().default('in_stock').notNull(),
	current_warehouse_id: uuid(),
	current_location_id: uuid(),
	notes: text(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_inventory_item_units_item_id").using("btree", table.item_id.asc().nullsLast().op("uuid_ops")),
	uniqueIndex("idx_inventory_item_units_serial_no").using("btree", table.serial_no.asc().nullsLast().op("text_ops")),
	index("idx_inventory_item_units_status").using("btree", table.status.asc().nullsLast().op("enum_ops")),
	foreignKey({
			columns: [table.current_location_id],
			foreignColumns: [warehouse_locationsInInventory.id],
			name: "item_units_current_location_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.current_warehouse_id],
			foreignColumns: [warehousesInInventory.id],
			name: "item_units_current_warehouse_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.item_id],
			foreignColumns: [itemsInInventory.id],
			name: "item_units_item_id_fkey"
		}).onDelete("restrict"),
]);

export const itemsInInventory = inventory.table("items", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	part_name: text().notNull(),
	part_no: text(),
	item_type: text().default('part').notNull(),
	barcode: text(),
	unit_cost: numeric({ precision: 14, scale:  2 }).notNull(),
	unit_sell_price: numeric({ precision: 14, scale:  2 }).notNull(),
	tax_rate: numeric({ precision: 5, scale:  2 }),
	reorder_point: numeric({ precision: 12, scale:  3 }),
	is_active: boolean().default(true).notNull(),
	notes: text(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	created_by: uuid().notNull(),
	company_id: uuid().notNull(),
	category_id: uuid(),
	unit_id: uuid().notNull(),
	tracking_type: item_tracking_typeInInventory().default('none').notNull(),
	equivalent_group_id: uuid(),
	brand_id: uuid(),
}, (table) => [
	index("idx_inventory_items_is_active").using("btree", table.is_active.asc().nullsLast().op("bool_ops")),
	index("idx_inventory_items_item_type").using("btree", table.item_type.asc().nullsLast().op("text_ops")),
	uniqueIndex("idx_inventory_items_part_no").using("btree", table.part_no.asc().nullsLast().op("text_ops")).where(sql`(part_no IS NOT NULL)`),
	index("idx_items_brand_id").using("btree", table.brand_id.asc().nullsLast().op("uuid_ops")),
	index("idx_items_equivalent_group_id").using("btree", table.equivalent_group_id.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.brand_id],
			foreignColumns: [brandsInInventory.id],
			name: "items_brand_id_fkey"
		}),
	foreignKey({
			columns: [table.category_id],
			foreignColumns: [item_categoriesInInventory.id],
			name: "items_category_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.company_id],
			foreignColumns: [companiesInInventory.id],
			name: "items_company_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.created_by],
			foreignColumns: [usersInCore.id],
			name: "items_created_by_fkey"
		}),
	foreignKey({
			columns: [table.equivalent_group_id],
			foreignColumns: [item_equivalent_groupsInInventory.id],
			name: "items_equivalent_group_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.unit_id],
			foreignColumns: [unitsInInventory.id],
			name: "items_unit_id_fkey"
		}).onDelete("restrict"),
	check("chk_items_item_type", sql`item_type = ANY (ARRAY['part'::text, 'product'::text, 'service'::text, 'tool'::text])`),
]);

export const stock_ledgerInInventory = inventory.table("stock_ledger", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	item_id: uuid().notNull(),
	warehouse_id: uuid().notNull(),
	movement_type: movement_typeInInventory().notNull(),
	quantity: numeric({ precision: 12, scale:  3 }).notNull(),
	unit_cost_at_movement: numeric({ precision: 14, scale:  2 }).notNull(),
	reference_type: movement_reference_typeInInventory().default('manual').notNull(),
	reference_id: uuid(),
	performed_by: uuid(),
	notes: text(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	work_order_id: uuid(),
	location_id: uuid().notNull(),
	lot_id: uuid(),
	item_unit_id: uuid(),
}, (table) => [
	index("idx_stock_ledger_item_created").using("btree", table.item_id.asc().nullsLast().op("timestamptz_ops"), table.created_at.desc().nullsFirst().op("uuid_ops")),
	index("idx_stock_ledger_performed_by").using("btree", table.performed_by.asc().nullsLast().op("uuid_ops")),
	index("idx_stock_ledger_reference").using("btree", table.reference_type.asc().nullsLast().op("enum_ops"), table.reference_id.asc().nullsLast().op("enum_ops")),
	index("idx_stock_ledger_warehouse_id").using("btree", table.warehouse_id.asc().nullsLast().op("uuid_ops")),
	index("idx_stock_ledger_wh_item_created").using("btree", table.warehouse_id.asc().nullsLast().op("uuid_ops"), table.item_id.asc().nullsLast().op("uuid_ops"), table.created_at.desc().nullsFirst().op("uuid_ops")),
	index("idx_stock_ledger_work_order_id").using("btree", table.work_order_id.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.item_id],
			foreignColumns: [itemsInInventory.id],
			name: "stock_ledger_item_id_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.item_unit_id],
			foreignColumns: [item_unitsInInventory.id],
			name: "stock_ledger_item_unit_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.location_id],
			foreignColumns: [warehouse_locationsInInventory.id],
			name: "stock_ledger_location_id_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.lot_id],
			foreignColumns: [item_lotsInInventory.id],
			name: "stock_ledger_lot_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.performed_by],
			foreignColumns: [usersInCore.id],
			name: "stock_ledger_performed_by_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.warehouse_id],
			foreignColumns: [warehousesInInventory.id],
			name: "stock_ledger_warehouse_id_fkey"
		}).onDelete("restrict"),
	check("chk_stock_ledger_quantity_nonzero", sql`quantity <> (0)::numeric`),
]);

export const warehousesInInventory = inventory.table("warehouses", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	name: text().notNull(),
	code: text().notNull(),
	address: text(),
	city: text(),
	manager_id: uuid(),
	phone: text(),
	is_default: boolean().default(false).notNull(),
	status: warehouse_statusInInventory().default('active').notNull(),
	notes: text(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	created_by: uuid().notNull(),
}, (table) => [
	uniqueIndex("idx_inventory_warehouses_code").using("btree", table.code.asc().nullsLast().op("text_ops")),
	uniqueIndex("idx_inventory_warehouses_one_default").using("btree", table.is_default.asc().nullsLast().op("bool_ops")).where(sql`is_default`),
	foreignKey({
			columns: [table.manager_id],
			foreignColumns: [usersInCore.id],
			name: "fk_inventory_warehouses_manager"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.created_by],
			foreignColumns: [usersInCore.id],
			name: "warehouses_created_by_fkey"
		}),
]);

export const item_categoriesInInventory = inventory.table("item_categories", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	name: text().notNull(),
	parent_id: uuid(),
	description: text(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	code: text(),
}, (table) => [
	uniqueIndex("idx_inventory_item_categories_name").using("btree", table.name.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.parent_id],
			foreignColumns: [table.id],
			name: "item_categories_parent_id_fkey"
		}).onDelete("set null"),
	unique("uq_item_categories_code").on(table.code),
]);

export const pending_receipt_linesInInventory = inventory.table("pending_receipt_lines", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	pending_receipt_id: uuid().notNull(),
	source_part_id: uuid(),
	part_name: text().notNull(),
	unit: text().default('').notNull(),
	qty_expected: numeric({ precision: 12, scale:  3 }).notNull(),
	qty_received: numeric({ precision: 12, scale:  3 }).default('0').notNull(),
	unit_weight: numeric({ precision: 12, scale:  3 }).default('0').notNull(),
	unit_cost: numeric({ precision: 14, scale:  2 }).default('0').notNull(),
	unit_cost_thb: numeric({ precision: 14, scale:  2 }).default('0').notNull(),
	item_id: uuid(),
	status: pending_receipt_statusInInventory().default('pending').notNull(),
	notes: text(),
	sort_order: integer().default(0).notNull(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_pending_receipt_lines_item").using("btree", table.item_id.asc().nullsLast().op("uuid_ops")).where(sql`(item_id IS NOT NULL)`),
	index("idx_pending_receipt_lines_receipt").using("btree", table.pending_receipt_id.asc().nullsLast().op("uuid_ops")),
	index("idx_pending_receipt_lines_status").using("btree", table.status.asc().nullsLast().op("enum_ops")),
	foreignKey({
			columns: [table.item_id],
			foreignColumns: [itemsInInventory.id],
			name: "pending_receipt_lines_item_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.pending_receipt_id],
			foreignColumns: [pending_receiptsInInventory.id],
			name: "pending_receipt_lines_pending_receipt_id_fkey"
		}).onDelete("cascade"),
	check("chk_pending_line_qty_received", sql`qty_received <= qty_expected`),
	check("pending_receipt_lines_qty_expected_check", sql`qty_expected > (0)::numeric`),
	check("pending_receipt_lines_qty_received_check", sql`qty_received >= (0)::numeric`),
	check("pending_receipt_lines_unit_cost_check", sql`unit_cost >= (0)::numeric`),
	check("pending_receipt_lines_unit_cost_thb_check", sql`unit_cost_thb >= (0)::numeric`),
	check("pending_receipt_lines_unit_weight_check", sql`unit_weight >= (0)::numeric`),
]);

export const pending_receiptsInInventory = inventory.table("pending_receipts", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	source_type: pending_receipt_sourceInInventory().notNull(),
	source_id: uuid().notNull(),
	external_group_id: uuid(),
	source_number: text(),
	source_name: text().default('').notNull(),
	country: text().default('').notNull(),
	source_type_label: text(),
	currency: char({ length: 3 }).default('THB').notNull(),
	exchange_rate: numeric({ precision: 18, scale:  8 }).default('1').notNull(),
	stock_shipping_before_vat: numeric({ precision: 14, scale:  2 }).default('0').notNull(),
	stock_shipping_vat: numeric({ precision: 14, scale:  2 }).default('0').notNull(),
	stock_shipping_total: numeric({ precision: 14, scale:  2 }).default('0').notNull(),
	total_box_weight: numeric({ precision: 14, scale:  4 }).default('0').notNull(),
	stock_weight: numeric({ precision: 14, scale:  4 }).default('0').notNull(),
	stock_weight_ratio: numeric({ precision: 12, scale:  8 }).default('0').notNull(),
	status: pending_receipt_statusInInventory().default('pending').notNull(),
	notes: text(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_pending_receipts_active").using("btree", table.created_at.desc().nullsFirst().op("timestamptz_ops")).where(sql`(status = ANY (ARRAY['pending'::inventory.pending_receipt_status, 'partially_received'::inventory.pending_receipt_status]))`),
	index("idx_pending_receipts_source").using("btree", table.source_type.asc().nullsLast().op("uuid_ops"), table.source_id.asc().nullsLast().op("enum_ops")),
	index("idx_pending_receipts_status").using("btree", table.status.asc().nullsLast().op("enum_ops")),
	unique("uq_pending_receipts_source_group").on(table.external_group_id, table.source_id, table.source_type),
	check("pending_receipts_exchange_rate_check", sql`exchange_rate > (0)::numeric`),
	check("pending_receipts_stock_shipping_before_vat_check", sql`stock_shipping_before_vat >= (0)::numeric`),
	check("pending_receipts_stock_shipping_total_check", sql`stock_shipping_total >= (0)::numeric`),
	check("pending_receipts_stock_shipping_vat_check", sql`stock_shipping_vat >= (0)::numeric`),
]);

export const requisitionsInInventory = inventory.table("requisitions", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	requisition_no: text().notNull(),
	requested_by: uuid().notNull(),
	project_id: uuid(),
	purpose: text(),
	status: requisition_statusInInventory().default('draft').notNull(),
	approved_by: uuid(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	uniqueIndex("idx_inventory_requisitions_no").using("btree", table.requisition_no.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.approved_by],
			foreignColumns: [usersInCore.id],
			name: "requisitions_approved_by_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.requested_by],
			foreignColumns: [usersInCore.id],
			name: "requisitions_requested_by_fkey"
		}),
]);

export const purchase_order_linesInProcurement = procurement.table("purchase_order_lines", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	purchase_order_id: uuid().notNull(),
	item_id: uuid(),
	description: text().notNull(),
	quantity: numeric({ precision: 12, scale:  3 }).notNull(),
	unit_price: numeric({ precision: 14, scale:  2 }).notNull(),
	total: numeric({ precision: 14, scale:  2 }).generatedAlwaysAs(sql`(quantity * unit_price)`),
	quantity_received: numeric({ precision: 12, scale:  3 }).default('0').notNull(),
}, (table) => [
	index("idx_procurement_po_lines_item_id").using("btree", table.item_id.asc().nullsLast().op("uuid_ops")),
	index("idx_procurement_po_lines_po_id").using("btree", table.purchase_order_id.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.item_id],
			foreignColumns: [itemsInInventory.id],
			name: "fk_procurement_po_lines_item"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.purchase_order_id],
			foreignColumns: [purchase_ordersInProcurement.id],
			name: "purchase_order_lines_purchase_order_id_fkey"
		}).onDelete("cascade"),
	check("chk_po_lines_received_nonnegative", sql`quantity_received >= (0)::numeric`),
	check("chk_po_lines_received_not_over", sql`quantity_received <= quantity`),
]);

export const purchase_ordersInProcurement = procurement.table("purchase_orders", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	number: text().notNull(),
	supplier_id: uuid(),
	status: po_statusInProcurement().default('draft').notNull(),
	order_date: date().notNull(),
	expected_date: date(),
	received_date: date(),
	currency: char({ length: 3 }).default('USD').notNull(),
	subtotal: numeric({ precision: 14, scale:  2 }).default('0').notNull(),
	tax_rate: numeric({ precision: 5, scale:  2 }),
	tax_amount: numeric({ precision: 14, scale:  2 }).generatedAlwaysAs(sql`round(((subtotal * COALESCE(tax_rate, (0)::numeric)) / (100)::numeric), 2)`),
	total: numeric({ precision: 14, scale:  2 }).generatedAlwaysAs(sql`(subtotal + round(((subtotal * COALESCE(tax_rate, (0)::numeric)) / (100)::numeric), 2))`),
	project_id: uuid(),
	awarded_from_quote_request_id: uuid(),
	notes: text(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	created_by: uuid().notNull(),
}, (table) => [
	uniqueIndex("idx_procurement_po_number").using("btree", table.number.asc().nullsLast().op("text_ops")),
	index("idx_procurement_po_open").using("btree", table.supplier_id.asc().nullsLast().op("uuid_ops"), table.order_date.asc().nullsLast().op("uuid_ops")).where(sql`(status <> ALL (ARRAY['received'::procurement.po_status, 'cancelled'::procurement.po_status]))`),
	index("idx_procurement_po_project_id").using("btree", table.project_id.asc().nullsLast().op("uuid_ops")).where(sql`(project_id IS NOT NULL)`),
	index("idx_procurement_po_status").using("btree", table.status.asc().nullsLast().op("enum_ops")),
	index("idx_procurement_po_supplier").using("btree", table.supplier_id.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.awarded_from_quote_request_id],
			foreignColumns: [quote_requestsInProcurement.id],
			name: "purchase_orders_awarded_from_quote_request_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.created_by],
			foreignColumns: [usersInCore.id],
			name: "purchase_orders_created_by_fkey"
		}),
	foreignKey({
			columns: [table.supplier_id],
			foreignColumns: [suppliersInProcurement.id],
			name: "purchase_orders_supplier_id_fkey"
		}).onDelete("set null"),
]);

export const quote_requestsInProcurement = procurement.table("quote_requests", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	request_number: text().notNull(),
	title: text().notNull(),
	description: text(),
	deadline: date().notNull(),
	status: rfq_statusInProcurement().default('draft').notNull(),
	currency: char({ length: 3 }).default('USD').notNull(),
	project_id: uuid(),
	awarded_supplier_id: uuid(),
	notes: text(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	created_by: uuid().notNull(),
}, (table) => [
	uniqueIndex("idx_procurement_rfq_number").using("btree", table.request_number.asc().nullsLast().op("text_ops")),
	index("idx_procurement_rfq_project_id").using("btree", table.project_id.asc().nullsLast().op("uuid_ops")).where(sql`(project_id IS NOT NULL)`),
	index("idx_procurement_rfq_status").using("btree", table.status.asc().nullsLast().op("enum_ops")),
	foreignKey({
			columns: [table.awarded_supplier_id],
			foreignColumns: [suppliersInProcurement.id],
			name: "quote_requests_awarded_supplier_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.created_by],
			foreignColumns: [usersInCore.id],
			name: "quote_requests_created_by_fkey"
		}),
]);

export const supplier_quotesInProcurement = procurement.table("supplier_quotes", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	quote_request_id: uuid().notNull(),
	supplier_id: uuid().notNull(),
	status: supplier_quote_statusInProcurement().default('pending').notNull(),
	submitted_at: timestamp({ withTimezone: true, mode: 'string' }),
	valid_until: date(),
	subtotal: numeric({ precision: 14, scale:  2 }).default('0').notNull(),
	tax_rate: numeric({ precision: 5, scale:  2 }),
	tax_amount: numeric({ precision: 14, scale:  2 }).generatedAlwaysAs(sql`round(((subtotal * COALESCE(tax_rate, (0)::numeric)) / (100)::numeric), 2)`),
	total: numeric({ precision: 14, scale:  2 }).generatedAlwaysAs(sql`(subtotal + round(((subtotal * COALESCE(tax_rate, (0)::numeric)) / (100)::numeric), 2))`),
	delivery_days: integer(),
	payment_terms: text(),
	rating: numeric({ precision: 2, scale:  1 }),
	review_notes: text(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	created_by: uuid().notNull(),
}, (table) => [
	index("idx_procurement_supplier_quotes_rfq").using("btree", table.quote_request_id.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.created_by],
			foreignColumns: [usersInCore.id],
			name: "supplier_quotes_created_by_fkey"
		}),
	foreignKey({
			columns: [table.quote_request_id],
			foreignColumns: [quote_requestsInProcurement.id],
			name: "supplier_quotes_quote_request_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.supplier_id],
			foreignColumns: [suppliersInProcurement.id],
			name: "supplier_quotes_supplier_id_fkey"
		}).onDelete("cascade"),
]);

export const suppliersInProcurement = procurement.table("suppliers", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	name: text().notNull(),
	contact_name: text(),
	email: text(),
	phone: text(),
	website: text(),
	address: text(),
	city: text(),
	country: text(),
	category: text(),
	status: supplier_statusInProcurement().default('active').notNull(),
	tax_id: text(),
	payment_terms: text(),
	rating: numeric({ precision: 2, scale:  1 }),
	notes: text(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	created_by: uuid().notNull(),
	abbreviation: text(),
}, (table) => [
	index("idx_procurement_suppliers_status").using("btree", table.status.asc().nullsLast().op("enum_ops")),
	foreignKey({
			columns: [table.created_by],
			foreignColumns: [usersInCore.id],
			name: "suppliers_created_by_fkey"
		}),
	unique("uq_suppliers_abbreviation").on(table.abbreviation),
]);

export const supplier_quote_linesInProcurement = procurement.table("supplier_quote_lines", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	supplier_quote_id: uuid().notNull(),
	quote_request_line_id: uuid(),
	description: text().notNull(),
	quantity: numeric({ precision: 12, scale:  3 }).notNull(),
	unit: text().notNull(),
	unit_price: numeric({ precision: 14, scale:  2 }).notNull(),
	total: numeric({ precision: 14, scale:  2 }).generatedAlwaysAs(sql`(quantity * unit_price)`),
	notes: text(),
}, (table) => [
	index("idx_procurement_supplier_quote_lines_quote_id").using("btree", table.supplier_quote_id.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.quote_request_line_id],
			foreignColumns: [quote_request_linesInProcurement.id],
			name: "supplier_quote_lines_quote_request_line_id_fkey"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.supplier_quote_id],
			foreignColumns: [supplier_quotesInProcurement.id],
			name: "supplier_quote_lines_supplier_quote_id_fkey"
		}).onDelete("cascade"),
]);

export const activity_logInCore = core.table("activity_log", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	actor_user_id: uuid().notNull(),
	module_id: uuid(),
	action: text().notNull(),
	entity_type: text().notNull(),
	entity_id: text().notNull(),
	entity_title: text(),
	description: text().notNull(),
	link: text(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_activity_log_actor_user_id").using("btree", table.actor_user_id.asc().nullsLast().op("uuid_ops")),
	index("idx_activity_log_created_at").using("btree", table.created_at.asc().nullsLast().op("timestamptz_ops")),
	index("idx_activity_log_entity").using("btree", table.entity_type.asc().nullsLast().op("text_ops"), table.entity_id.asc().nullsLast().op("text_ops")),
	foreignKey({
			columns: [table.actor_user_id],
			foreignColumns: [usersInCore.id],
			name: "activity_log_actor_user_id_fkey"
		}),
	foreignKey({
			columns: [table.module_id],
			foreignColumns: [modulesInCore.id],
			name: "activity_log_module_id_fkey"
		}),
]);

export const audit_logsInCore = core.table("audit_logs", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	actor_user_id: uuid(),
	module_id: uuid(),
	action: text().notNull(),
	entity_type: text(),
	entity_id: uuid(),
	description: text().notNull(),
	changes: jsonb(),
	severity: audit_severityInCore().default('info').notNull(),
	ip_address: inet(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_audit_logs_actor_user_id").using("btree", table.actor_user_id.asc().nullsLast().op("uuid_ops")),
	index("idx_audit_logs_created_at").using("btree", table.created_at.asc().nullsLast().op("timestamptz_ops")),
	index("idx_audit_logs_entity_created").using("btree", table.entity_type.asc().nullsLast().op("uuid_ops"), table.entity_id.asc().nullsLast().op("timestamptz_ops"), table.created_at.desc().nullsFirst().op("timestamptz_ops")).where(sql`(entity_id IS NOT NULL)`),
	index("idx_audit_logs_module_id").using("btree", table.module_id.asc().nullsLast().op("uuid_ops")),
	index("idx_audit_logs_severity").using("btree", table.severity.asc().nullsLast().op("enum_ops")),
	foreignKey({
			columns: [table.actor_user_id],
			foreignColumns: [usersInCore.id],
			name: "audit_logs_actor_user_id_fkey"
		}),
	foreignKey({
			columns: [table.module_id],
			foreignColumns: [modulesInCore.id],
			name: "audit_logs_module_id_fkey"
		}),
]);

export const departmentsInCore = core.table("departments", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	code: text().notNull(),
	name: text().notNull(),
	description: text(),
	is_active: boolean().default(true).notNull(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	uniqueIndex("idx_departments_code").using("btree", table.code.asc().nullsLast().op("text_ops")),
	uniqueIndex("idx_departments_name").using("btree", sql`lower(name)`),
]);

export const user_department_transfersInCore = core.table("user_department_transfers", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	user_id: uuid().notNull(),
	from_department_id: uuid().notNull(),
	to_department_id: uuid().notNull(),
	from_department_name: text().notNull(),
	to_department_name: text().notNull(),
	old_roles: jsonb().default([]).notNull(),
	new_roles: jsonb().default([]).notNull(),
	transferred_by: uuid(),
	transferred_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	note: text(),
}, (table) => [
	index("idx_user_department_transfers_date").using("btree", table.transferred_at.desc().nullsFirst().op("timestamptz_ops")),
	index("idx_user_department_transfers_user").using("btree", table.user_id.asc().nullsLast().op("timestamptz_ops"), table.transferred_at.desc().nullsFirst().op("timestamptz_ops")),
	foreignKey({
			columns: [table.from_department_id],
			foreignColumns: [departmentsInCore.id],
			name: "user_department_transfers_from_department_id_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.to_department_id],
			foreignColumns: [departmentsInCore.id],
			name: "user_department_transfers_to_department_id_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.transferred_by],
			foreignColumns: [usersInCore.id],
			name: "user_department_transfers_transferred_by_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.user_id],
			foreignColumns: [usersInCore.id],
			name: "user_department_transfers_user_id_fkey"
		}).onDelete("restrict"),
	check("chk_transfer_different_department", sql`from_department_id <> to_department_id`),
	check("chk_transfer_new_roles_array", sql`jsonb_typeof(new_roles) = 'array'::text`),
	check("chk_transfer_old_roles_array", sql`jsonb_typeof(old_roles) = 'array'::text`),
]);

export const warehouse_locationsInInventory = inventory.table("warehouse_locations", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	warehouse_id: uuid().notNull(),
	code: text().notNull(),
	description: text(),
	is_active: boolean().default(true).notNull(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	is_default: boolean().default(false).notNull(),
}, (table) => [
	uniqueIndex("idx_inventory_warehouse_locations_code").using("btree", table.warehouse_id.asc().nullsLast().op("uuid_ops"), table.code.asc().nullsLast().op("uuid_ops")),
	uniqueIndex("idx_inventory_warehouse_locations_one_default").using("btree", table.warehouse_id.asc().nullsLast().op("uuid_ops")).where(sql`is_default`),
	foreignKey({
			columns: [table.warehouse_id],
			foreignColumns: [warehousesInInventory.id],
			name: "warehouse_locations_warehouse_id_fkey"
		}).onDelete("cascade"),
	unique("uq_warehouse_locations_id_warehouse").on(table.id, table.warehouse_id),
]);

export const item_lotsInInventory = inventory.table("item_lots", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	item_id: uuid().notNull(),
	lot_no: text().notNull(),
	manufactured_date: date(),
	expiry_date: date(),
	received_date: date(),
	unit_cost: numeric({ precision: 14, scale:  2 }),
	supplier_id: uuid(),
	country_of_origin: text(),
	notes: text(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_inventory_item_lots_expiry_date").using("btree", table.expiry_date.asc().nullsLast().op("date_ops")).where(sql`(expiry_date IS NOT NULL)`),
	index("idx_inventory_item_lots_item_id").using("btree", table.item_id.asc().nullsLast().op("uuid_ops")),
	uniqueIndex("idx_inventory_item_lots_item_lot_no").using("btree", table.item_id.asc().nullsLast().op("text_ops"), table.lot_no.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.item_id],
			foreignColumns: [itemsInInventory.id],
			name: "item_lots_item_id_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.supplier_id],
			foreignColumns: [suppliersInProcurement.id],
			name: "item_lots_supplier_id_fkey"
		}).onDelete("set null"),
]);

export const item_equivalent_groupsInInventory = inventory.table("item_equivalent_groups", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	name: text().notNull(),
	description: text(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	created_by: uuid(),
}, (table) => [
	foreignKey({
			columns: [table.created_by],
			foreignColumns: [usersInCore.id],
			name: "item_equivalent_groups_created_by_fkey"
		}),
]);

export const item_suppliersInInventory = inventory.table("item_suppliers", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	item_id: uuid().notNull(),
	supplier_id: uuid().notNull(),
	supplier_part_no: text(),
	unit_cost: numeric({ precision: 14, scale:  2 }),
	lead_time_days: integer(),
	is_preferred: boolean().default(false).notNull(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	uniqueIndex("idx_inventory_item_suppliers_item_supplier").using("btree", table.item_id.asc().nullsLast().op("uuid_ops"), table.supplier_id.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.item_id],
			foreignColumns: [itemsInInventory.id],
			name: "item_suppliers_item_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.supplier_id],
			foreignColumns: [suppliersInProcurement.id],
			name: "item_suppliers_supplier_id_fkey"
		}).onDelete("cascade"),
]);

export const unitsInInventory = inventory.table("units", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	name: text().notNull(),
	abbreviation: text(),
	is_active: boolean().default(true).notNull(),
	created_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	uniqueIndex("idx_inventory_units_name").using("btree", table.name.asc().nullsLast().op("text_ops")),
]);

export const stock_balancesInInventory = inventory.table("stock_balances", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	item_id: uuid().notNull(),
	warehouse_id: uuid().notNull(),
	lot_id: uuid(),
	quantity_on_hand: numeric({ precision: 12, scale:  3 }).default('0').notNull(),
	quantity_reserved: numeric({ precision: 12, scale:  3 }).default('0').notNull(),
	last_updated: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.item_id],
			foreignColumns: [itemsInInventory.id],
			name: "stock_balances_item_id_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.lot_id],
			foreignColumns: [item_lotsInInventory.id],
			name: "stock_balances_lot_id_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.warehouse_id],
			foreignColumns: [warehousesInInventory.id],
			name: "stock_balances_warehouse_id_fkey"
		}).onDelete("restrict"),
	unique("uq_stock_balances_key").on(table.item_id, table.lot_id, table.warehouse_id),
	check("chk_stock_balances_on_hand_nonnegative", sql`quantity_on_hand >= (0)::numeric`),
	check("chk_stock_balances_reserved_nonnegative", sql`quantity_reserved >= (0)::numeric`),
	check("chk_stock_balances_reserved_le_on_hand", sql`quantity_reserved <= quantity_on_hand`),
]);

export const stock_location_balancesInInventory = inventory.table("stock_location_balances", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	item_id: uuid().notNull(),
	warehouse_id: uuid().notNull(),
	location_id: uuid().notNull(),
	lot_id: uuid(),
	quantity_on_hand: numeric({ precision: 12, scale:  3 }).default('0').notNull(),
	last_updated: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	index("idx_stock_location_balances_location").using("btree", table.location_id.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.item_id],
			foreignColumns: [itemsInInventory.id],
			name: "stock_location_balances_item_id_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.warehouse_id, table.location_id],
			foreignColumns: [warehouse_locationsInInventory.id, warehouse_locationsInInventory.warehouse_id],
			name: "stock_location_balances_location_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.lot_id],
			foreignColumns: [item_lotsInInventory.id],
			name: "stock_location_balances_lot_id_fkey"
		}).onDelete("restrict"),
	foreignKey({
			columns: [table.warehouse_id],
			foreignColumns: [warehousesInInventory.id],
			name: "stock_location_balances_warehouse_id_fkey"
		}).onDelete("restrict"),
	unique("uq_stock_location_balances_key").on(table.item_id, table.location_id, table.lot_id, table.warehouse_id),
	check("chk_stock_location_balances_on_hand_nonnegative", sql`quantity_on_hand >= (0)::numeric`),
]);

export const quote_request_linesInProcurement = procurement.table("quote_request_lines", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	quote_request_id: uuid().notNull(),
	item_id: uuid(),
	description: text().notNull(),
	quantity: numeric({ precision: 12, scale:  3 }).notNull(),
	unit: text().notNull(),
	target_price: numeric({ precision: 14, scale:  2 }),
}, (table) => [
	index("idx_procurement_rfq_lines_item_id").using("btree", table.item_id.asc().nullsLast().op("uuid_ops")),
	index("idx_procurement_rfq_lines_rfq_id").using("btree", table.quote_request_id.asc().nullsLast().op("uuid_ops")),
	foreignKey({
			columns: [table.item_id],
			foreignColumns: [itemsInInventory.id],
			name: "fk_procurement_rfq_lines_item"
		}).onDelete("set null"),
	foreignKey({
			columns: [table.quote_request_id],
			foreignColumns: [quote_requestsInProcurement.id],
			name: "quote_request_lines_quote_request_id_fkey"
		}).onDelete("cascade"),
]);

export const role_permissionsInCore = core.table("role_permissions", {
	role_id: uuid().notNull(),
	permission_id: uuid().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.permission_id],
			foreignColumns: [permissionsInCore.id],
			name: "role_permissions_permission_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.role_id],
			foreignColumns: [rolesInCore.id],
			name: "role_permissions_role_id_fkey"
		}).onDelete("cascade"),
	primaryKey({ columns: [table.permission_id, table.role_id], name: "role_permissions_pkey"}),
]);

export const user_rolesInCore = core.table("user_roles", {
	user_id: uuid().notNull(),
	role_id: uuid().notNull(),
	assigned_at: timestamp({ withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	assigned_by: uuid(),
}, (table) => [
	foreignKey({
			columns: [table.assigned_by],
			foreignColumns: [usersInCore.id],
			name: "user_roles_assigned_by_fkey"
		}),
	foreignKey({
			columns: [table.role_id],
			foreignColumns: [rolesInCore.id],
			name: "user_roles_role_id_fkey"
		}).onDelete("cascade"),
	foreignKey({
			columns: [table.user_id],
			foreignColumns: [usersInCore.id],
			name: "user_roles_user_id_fkey"
		}).onDelete("cascade"),
	primaryKey({ columns: [table.role_id, table.user_id], name: "user_roles_pkey"}),
]);
export const v_users_directoryInCore = core.view("v_users_directory", {	id: uuid(),
	username: text(),
	external_subject: text(),
	name: text(),
	first_name: text(),
	last_name: text(),
	email: text(),
	phone: text(),
	address: text(),
	city: text(),
	country: text(),
	avatar_path: text(),
	is_active: boolean(),
	access_scope: user_access_scopeInCore(),
	department_id: uuid(),
	department_name: text(),
	employee_record_id: uuid(),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	employee_code: bigint({ mode: "number" }),
	start_date: date(),
	end_date: date(),
	employment_type: employment_typeInCore(),
	employment_status: employment_statusInCore(),
	last_login_at: timestamp({ withTimezone: true, mode: 'string' }),
	created_at: timestamp({ withTimezone: true, mode: 'string' }),
	updated_at: timestamp({ withTimezone: true, mode: 'string' }),
}).as(sql`SELECT u.id, COALESCE(ua.username, u.username) AS username, COALESCE(ua.external_subject, u.external_subject) AS external_subject, u.name, up.first_name, up.last_name, COALESCE(up.email, u.email) AS email, COALESCE(up.phone, u.phone) AS phone, COALESCE(up.address, u.address) AS address, COALESCE(up.city, u.city) AS city, COALESCE(up.country, u.country) AS country, up.avatar_path, u.is_active, u.access_scope, u.department_id, COALESCE(d.name, u.department) AS department_name, e.id AS employee_record_id, COALESCE(e.employee_code, u.employee_code) AS employee_code, COALESCE(e.start_date, u.start_date) AS start_date, e.end_date, COALESCE(e.employment_type, u.employment_type) AS employment_type, e.employment_status, GREATEST(ua.last_login_at, u.last_login_at) AS last_login_at, u.created_at, u.updated_at FROM core.users u LEFT JOIN core.user_accounts ua ON ua.user_id = u.id LEFT JOIN core.user_profiles up ON up.user_id = u.id LEFT JOIN core.employees e ON e.user_id = u.id LEFT JOIN core.departments d ON d.id = u.department_id`);


