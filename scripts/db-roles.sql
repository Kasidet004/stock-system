-- Run as PostgreSQL administrator against stockdb after migrations.
-- Roles remain NOLOGIN until each password is set interactively and LOGIN is enabled below.
DO $$
BEGIN
  CREATE ROLE app_rw NOLOGIN;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$
BEGIN
  CREATE ROLE app_ro NOLOGIN;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$
BEGIN
  CREATE ROLE migrator NOLOGIN;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
DO $$
BEGIN
  CREATE ROLE stock_adjuster NOLOGIN;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;
ALTER ROLE stock_adjuster NOLOGIN;

GRANT USAGE ON SCHEMA core, inventory, stock_app TO app_rw;
REVOKE SELECT ON inventory.items, inventory.companies, inventory.warehouses,
  inventory.warehouse_locations, inventory.stock_balances,
  inventory.stock_location_balances, inventory.stock_ledger,
  inventory.item_lots, inventory.item_units FROM app_rw;
GRANT SELECT (id, part_name, part_no, barcode, item_type, reorder_point, is_active,
  category_id, brand_id, unit_id, tracking_type, equivalent_group_id, company_id)
  ON inventory.items TO app_rw;
GRANT INSERT (id, part_name, part_no, barcode, item_type, unit_cost, unit_sell_price,
  reorder_point, company_id, unit_id, category_id, brand_id, created_by, is_active)
  ON inventory.items TO app_rw;
GRANT UPDATE (unit_cost, unit_sell_price, updated_at)
  ON inventory.items TO app_rw;
GRANT SELECT ON inventory.companies, inventory.item_categories, inventory.brands, inventory.units TO app_rw;
ALTER FUNCTION inventory.items_set_barcode() SECURITY DEFINER;
ALTER FUNCTION inventory.sync_stock_balance() SECURITY DEFINER;
ALTER FUNCTION inventory.stock_ledger_resolve_location() SECURITY DEFINER;
GRANT SELECT (id, name, code, manager_id, status, is_default)
  ON inventory.warehouses TO app_rw;
GRANT SELECT (id, warehouse_id, is_default)
  ON inventory.warehouse_locations TO app_rw;
GRANT SELECT (item_id, warehouse_id, lot_id, quantity_on_hand, quantity_reserved)
  ON inventory.stock_balances TO app_rw;
GRANT SELECT (item_id, warehouse_id, location_id, lot_id, quantity_on_hand)
  ON inventory.stock_location_balances TO app_rw;
GRANT SELECT (id, item_id, warehouse_id, movement_type, quantity,
  reference_type, reference_id, performed_by, notes, created_at, location_id, lot_id)
  ON inventory.stock_ledger TO app_rw;
GRANT INSERT (id, item_id, warehouse_id, location_id, movement_type, quantity,
  unit_cost_at_movement, reference_type, performed_by, notes)
  ON inventory.stock_ledger TO app_rw;
GRANT SELECT (id, item_id) ON inventory.item_lots TO app_rw;
REVOKE INSERT, UPDATE, DELETE ON inventory.stock_adjustments,
  inventory.stock_adjustment_lines FROM app_rw;
GRANT SELECT ON inventory.stock_adjustments, inventory.stock_adjustment_lines TO app_rw;
GRANT INSERT (id, adjustment_no, reason, adjusted_by) ON inventory.stock_adjustments TO app_rw;
GRANT UPDATE (reason) ON inventory.stock_adjustments TO app_rw;
GRANT INSERT (adjustment_id, item_id, lot_id, item_unit_id, quantity_before,
  quantity_after, warehouse_id, location_id) ON inventory.stock_adjustment_lines TO app_rw;
GRANT UPDATE (quantity_after) ON inventory.stock_adjustment_lines TO app_rw;
GRANT INSERT ON core.audit_logs TO app_rw;
GRANT SELECT, INSERT, UPDATE, DELETE ON core.notifications TO app_rw;
GRANT SELECT, INSERT, UPDATE ON stock_app.alert_log TO app_rw;
GRANT SELECT, INSERT, UPDATE ON stock_app.auth_sessions TO app_rw;
GRANT SELECT, INSERT, UPDATE ON stock_app.auth_login_attempts TO app_rw;
GRANT SELECT ON stock_app.v_warehouse_managers TO app_rw;
GRANT SELECT ON core.roles, core.user_roles, core.role_permissions,
  core.permissions, core.departments, core.notification_preferences TO app_rw;
REVOKE SELECT, UPDATE ON core.users, core.user_accounts FROM app_rw;
GRANT SELECT (id, name, email, department_id, is_active, last_login_at),
  UPDATE (last_login_at) ON core.users TO app_rw;
GRANT SELECT (user_id, password_hash, last_login_at),
  UPDATE (last_login_at, updated_at) ON core.user_accounts TO app_rw;

GRANT USAGE ON SCHEMA stock_app TO app_ro;
GRANT SELECT ON stock_app.v_chat_stock TO app_ro;
GRANT SELECT ON stock_app.v_chat_stock TO app_rw;
GRANT EXECUTE ON FUNCTION stock_app.approve_stock_adjustment(uuid, uuid) TO app_rw;

GRANT USAGE ON SCHEMA inventory TO migrator;
GRANT SELECT (id, part_name, part_no, barcode, item_type, reorder_point, is_active, category_id, brand_id, equivalent_group_id)
  ON inventory.items TO migrator;
GRANT SELECT (id, manager_id, status) ON inventory.warehouses TO migrator;
GRANT SELECT ON inventory.item_categories, inventory.brands, inventory.stock_balances TO migrator;

GRANT USAGE, CREATE ON SCHEMA stock_app TO migrator;
ALTER SCHEMA stock_app OWNER TO migrator;
ALTER TABLE stock_app.alert_log OWNER TO migrator;
ALTER TABLE stock_app.auth_sessions OWNER TO migrator;
ALTER TABLE stock_app.auth_login_attempts OWNER TO migrator;
ALTER VIEW stock_app.v_chat_stock OWNER TO migrator;
ALTER VIEW stock_app.v_warehouse_managers OWNER TO migrator;
GRANT USAGE ON SCHEMA core TO migrator;
GRANT SELECT (id, email, name, is_active) ON core.users TO migrator;
GRANT REFERENCES ON core.users TO migrator;
GRANT USAGE, CREATE ON SCHEMA drizzle TO migrator;
GRANT SELECT, INSERT, UPDATE ON drizzle.__drizzle_migrations TO migrator;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA drizzle TO migrator;
REVOKE DELETE ON drizzle.__drizzle_migrations FROM migrator;

-- These are intentionally not granted: hr, accounting, crm, assets, sales,
-- fleet, projects, operations, documents, portal, performance, automation.
