import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadEnvironment } from 'dotenv';
import { Pool } from 'pg';

loadEnvironment({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../../../.env') });

const databaseUrl = process.env.SEED_DATABASE_URL;
if (!databaseUrl) {
  throw new Error('SEED_DATABASE_URL must be set in the project root .env file.');
}

const ids = {
  department: 'e0000000-0000-4000-8000-000000000001',
  user: 'e0000000-0000-4000-8000-000000000002',
  module: 'e0000000-0000-4000-8000-000000000010',
  viewerRole: 'e0000000-0000-4000-8000-000000000011',
  staffRole: 'e0000000-0000-4000-8000-000000000012',
  adminRole: 'e0000000-0000-4000-8000-000000000013',
  readPermission: 'e0000000-0000-4000-8000-000000000014',
  updatePermission: 'e0000000-0000-4000-8000-000000000015',
  approvePermission: 'e0000000-0000-4000-8000-000000000016',
  company: 'e0000000-0000-4000-8000-000000000003',
  unit: 'e0000000-0000-4000-8000-000000000004',
  category: 'e0000000-0000-4000-8000-000000000005',
  brand: 'e0000000-0000-4000-8000-000000000006',
  warehouse: 'e0000000-0000-4000-8000-000000000007',
  item: 'e0000000-0000-4000-8000-000000000008',
  movement: 'e0000000-0000-4000-8000-000000000009',
} as const;

/** Inserts repeatable fake fixtures and lets the ledger trigger calculate balances. */
async function seed(): Promise<void> {
  const pool = new Pool({ connectionString: databaseUrl });
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    await client.query(
      `INSERT INTO core.departments (id, code, name)
       VALUES ($1, 'SEED_ONLY', 'Seed Department (fake)')
       ON CONFLICT (id) DO NOTHING`,
      [ids.department],
    );
    await client.query(
      `INSERT INTO core.users (id, name, email, department_id, is_active)
       VALUES ($1, 'Seed Warehouse Manager (fake)', 'warehouse.manager@stock-system.example.invalid', $2, true)
       ON CONFLICT (id) DO NOTHING`,
      [ids.user, ids.department],
    );
    await client.query(
      `INSERT INTO core.modules (id, code, name, description)
       VALUES ($1, 'SEED_ONLY', 'Seed Inventory Module (fake)', 'Fake seed fixture only')
       ON CONFLICT (id) DO NOTHING`,
      [ids.module],
    );
    await client.query(
      `INSERT INTO core.roles (id, name, description, is_system_role, department_id)
       VALUES ($1, 'Seed Viewer (fake)', 'Fake read-only role', false, $4),
              ($2, 'Seed Staff (fake)', 'Fake stock staff role', false, $4),
              ($3, 'Seed Admin (fake)', 'Fake administrative role', false, $4)
       ON CONFLICT (id) DO NOTHING`,
      [ids.viewerRole, ids.staffRole, ids.adminRole, ids.department],
    );
    await client.query(
      `INSERT INTO core.permissions (id, module_id, action, code, description, domain)
       VALUES ($1, $4, 'read', 'seed.inventory.read', 'Fake read permission', 'shared'),
              ($2, $4, 'update', 'seed.inventory.update', 'Fake update permission', 'shared'),
              ($3, $4, 'approve', 'seed.inventory.approve', 'Fake approval permission', 'shared')
       ON CONFLICT (id) DO NOTHING`,
      [ids.readPermission, ids.updatePermission, ids.approvePermission, ids.module],
    );
    await client.query(
      `INSERT INTO core.role_permissions (role_id, permission_id)
       VALUES ($1, $4), ($2, $4), ($2, $5), ($3, $4), ($3, $5), ($3, $6)
       ON CONFLICT (role_id, permission_id) DO NOTHING`,
      [ids.viewerRole, ids.staffRole, ids.adminRole, ids.readPermission, ids.updatePermission, ids.approvePermission],
    );
    await client.query(
      `INSERT INTO core.user_roles (user_id, role_id, assigned_by)
       VALUES ($1, $2, $1)
       ON CONFLICT (role_id, user_id) DO NOTHING`,
      [ids.user, ids.staffRole],
    );
    await client.query(
      `INSERT INTO inventory.companies (id, name, code)
       VALUES ($1, 'Seed Company (fake)', 'SEED_ONLY')
       ON CONFLICT (id) DO NOTHING`,
      [ids.company],
    );
    await client.query(
      `INSERT INTO inventory.units (id, name, abbreviation)
       VALUES ($1, 'Seed unit (fake)', 'ea')
       ON CONFLICT (id) DO NOTHING`,
      [ids.unit],
    );
    await client.query(
      `INSERT INTO inventory.item_categories (id, name, code)
       VALUES ($1, 'Seed category (fake)', 'SEED_ONLY')
       ON CONFLICT (id) DO NOTHING`,
      [ids.category],
    );
    await client.query(
      `INSERT INTO inventory.brands (id, name, abbreviation, created_by)
       VALUES ($1, 'Seed brand (fake)', 'SEED', $2)
       ON CONFLICT (id) DO NOTHING`,
      [ids.brand, ids.user],
    );
    await client.query(
      `INSERT INTO inventory.warehouses (id, name, code, manager_id, created_by)
       VALUES ($1, 'Seed Warehouse (fake)', 'SEED_ONLY', $2, $2)
       ON CONFLICT (id) DO NOTHING`,
      [ids.warehouse, ids.user],
    );
    const location = await client.query<{ id: string }>(
      `SELECT id FROM inventory.warehouse_locations
       WHERE warehouse_id = $1 AND is_default = true LIMIT 1`,
      [ids.warehouse],
    );
    const locationId = location.rows[0]?.id;
    if (!locationId) {
      throw new Error('Default warehouse location was not created by the database trigger.');
    }
    await client.query(
      `INSERT INTO inventory.items
         (id, part_name, part_no, item_type, unit_cost, unit_sell_price, reorder_point,
          company_id, unit_id, category_id, brand_id, created_by)
       VALUES ($1, 'Seed item (fake)', 'SEED-ITEM-001', 'part', 1.00, 2.00, 5.000,
               $2, $3, $4, $5, $6)
       ON CONFLICT (id) DO NOTHING`,
      [ids.item, ids.company, ids.unit, ids.category, ids.brand, ids.user],
    );
    await client.query(
      `INSERT INTO inventory.stock_ledger
         (id, item_id, warehouse_id, location_id, movement_type, quantity,
          unit_cost_at_movement, reference_type, performed_by, notes)
       VALUES ($1, $2, $3, $4, 'receipt', 12.000, 1.00, 'manual', $5, 'Fake seed movement')
       ON CONFLICT (id) DO NOTHING`,
      [ids.movement, ids.item, ids.warehouse, locationId, ids.user],
    );
    const totals = await client.query<{ ledger: string; balance: string }>(
      `SELECT
         COALESCE((SELECT SUM(quantity) FROM inventory.stock_ledger
                   WHERE item_id = $1 AND warehouse_id = $2), 0)::text AS ledger,
         COALESCE((SELECT SUM(quantity_on_hand) FROM inventory.stock_balances
                   WHERE item_id = $1 AND warehouse_id = $2), 0)::text AS balance`,
      [ids.item, ids.warehouse],
    );
    if (totals.rows[0]?.ledger !== totals.rows[0]?.balance) {
      throw new Error('Seed stock balance does not match the append-only ledger.');
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

await seed();

