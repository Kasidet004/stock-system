import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadEnvironment } from 'dotenv';
import { Pool } from 'pg';

loadEnvironment({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../../../.env') });

const databaseUrl = process.env.SEED_DATABASE_URL || 'postgresql://postgres:1234@localhost:5432/stockdb';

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
  lot: 'e0000000-0000-4000-8000-000000000009',
  movement: 'e0000000-0000-4000-8000-00000000000a',
} as const;

export async function seed(): Promise<void> {
  const pool = new Pool({ connectionString: databaseUrl });
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // 1. Core fixtures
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

    // Bootstrap user account for login if not present
    await client.query(
      `INSERT INTO core.user_accounts (user_id, username, password_hash)
       VALUES ($1, 'admin@cirrusmarine.com', '$argon2id$v=19$m=65536,t=3,p=4$fakehash$fake')
       ON CONFLICT (user_id) DO NOTHING`,
      [ids.user],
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
              ($3, $4, 'approve', 'seed.inventory.approve', 'Fake approval permission', 'shared'),
              ('e0000000-0000-4000-8000-000000000017'::uuid, $4, 'create', 'seed.inventory.create', 'Fake create permission', 'shared')
       ON CONFLICT (id) DO NOTHING`,
      [ids.readPermission, ids.updatePermission, ids.approvePermission, ids.module],
    );

    await client.query(
      `INSERT INTO core.role_permissions (role_id, permission_id)
       VALUES ($1, $4), ($2, $4), ($2, $5), ($3, $4), ($3, $5), ($3, $6), ($3, 'e0000000-0000-4000-8000-000000000017'::uuid)
       ON CONFLICT (role_id, permission_id) DO NOTHING`,
      [ids.viewerRole, ids.staffRole, ids.adminRole, ids.readPermission, ids.updatePermission, ids.approvePermission],
    );

    await client.query(
      `INSERT INTO core.user_roles (user_id, role_id, assigned_by)
       VALUES ($1, $2, $1), ($1, $3, $1)
       ON CONFLICT (role_id, user_id) DO NOTHING`,
      [ids.user, ids.staffRole, ids.adminRole],
    );

    // 2. Inventory fixtures
    await client.query(
      `INSERT INTO inventory.companies (id, name, code, barcode_letter)
       VALUES ($1, 'Seed Company (fake)', 'SEED_ONLY', 'C')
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
      `INSERT INTO inventory.item_categories (id, name, code, abbreviation)
       VALUES ($1, 'Seed category (fake)', 'SEED_ONLY', 'SEED')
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
      `INSERT INTO inventory.warehouses (id, name, code, manager_id, created_by, is_default, status)
       VALUES ($1, 'Seed Warehouse (fake)', 'SEED_ONLY', $2, $2, true, 'active')
       ON CONFLICT (id) DO NOTHING`,
      [ids.warehouse, ids.user],
    );

    await client.query(
      `INSERT INTO inventory.warehouse_locations (warehouse_id, code, description, is_default)
       VALUES ($1, 'DEFAULT', 'Default Location', true)
       ON CONFLICT DO NOTHING`,
      [ids.warehouse],
    );

    // Schema 42 item insertion (part_code must match ^[A-Z0-9]+$)
    await client.query(
      `INSERT INTO inventory.items
         (id, description, part_code, stock_code, unit_price,
          company_id, unit_id, category_id, brand_id, return_policy, created_by)
       VALUES ($1, 'Seed item (fake)', 'SEEDITEM001', 'STK001', 2.00,
               $2, $3, $4, $5, 'full', $6)
       ON CONFLICT (id) DO NOTHING`,
      [ids.item, ids.company, ids.unit, ids.category, ids.brand, ids.user],
    );

    // Schema 42 lot
    await client.query(
      `INSERT INTO inventory.lots (id, lot_no, po_number, received_by, note)
       VALUES ($1, 'DEFAULT', 'PO-SEED-001', $2, 'Default seed lot')
       ON CONFLICT (id) DO NOTHING`,
      [ids.lot, ids.user],
    );

    // Schema 42 stock_ledger
    await client.query(
      `INSERT INTO inventory.stock_ledger
         (id, part_id, lot_id, movement_type, quantity, source_document_type,
          source_document_id, source_document_line_id, actor)
       VALUES ($1, $2, $3, 'receipt', 25.000, 'lot', $1, $1, $4)
       ON CONFLICT (id) DO NOTHING`,
      [ids.movement, ids.item, ids.lot, ids.user],
    );

    await client.query('COMMIT');
    console.log('Seed completed successfully for Schema 42');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch(console.error);
