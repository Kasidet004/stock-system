import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadEnvironment } from 'dotenv';
import { Pool } from 'pg';
import { isAllowedEmailDomain, normalizeEmail } from './policy.js';
import { hashPassword } from './password.js';
import { stockRolePermissions } from './stock-permissions.js';

loadEnvironment({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../../../.env') });

/** Creates the first administrator and default system roles for the local installation. */
async function bootstrapAdministrator(): Promise<void> {
  const databaseUrl = process.env.SEED_DATABASE_URL;
  const email = normalizeEmail(process.env.BOOTSTRAP_ADMIN_EMAIL ?? '');
  const name = process.env.BOOTSTRAP_ADMIN_NAME?.trim() ?? '';
  const departmentCode = process.env.BOOTSTRAP_DEPARTMENT_CODE?.trim() ?? '';
  const departmentName = process.env.BOOTSTRAP_DEPARTMENT_NAME?.trim() ?? '';
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD ?? '';
  const domains = (process.env.ALLOWED_EMAIL_DOMAINS ?? '').split(',').map((value) => value.trim()).filter(Boolean);

  if (!databaseUrl || !email || !name || !departmentCode || !departmentName || !password) {
    throw new Error('Set SEED_DATABASE_URL, bootstrap admin fields, department fields, and BOOTSTRAP_ADMIN_PASSWORD in .env.');
  }
  if (!isAllowedEmailDomain(email, domains)) {
    throw new Error('Bootstrap administrator email is outside ALLOWED_EMAIL_DOMAINS.');
  }
  const passwordHash = await hashPassword(password);
  const pool = new Pool({ connectionString: databaseUrl });
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    const existingAdmin = await client.query(
      `SELECT 1 FROM core.users AS u
       JOIN core.user_roles AS ur ON ur.user_id = u.id
       JOIN core.roles AS r ON r.id = ur.role_id
       WHERE r.name = 'admin' AND r.is_system_role = true AND u.is_active = true LIMIT 1`,
    );
    if (existingAdmin.rowCount) throw new Error('An active administrator already exists.');

    await client.query(
      `INSERT INTO core.departments (code, name)
       VALUES ($1, $2)
       ON CONFLICT (code) DO NOTHING`,
      [departmentCode, departmentName],
    );
    const department = await client.query<{ id: string }>(
      'SELECT id FROM core.departments WHERE code = $1 AND is_active = true',
      [departmentCode],
    );
    if (!department.rows[0]?.id) throw new Error('Bootstrap department is missing or inactive.');
    const user = await client.query<{ id: string }>(
      `INSERT INTO core.users (name, email, department_id, is_active)
       VALUES ($1, $2, $3, true) RETURNING id`,
      [name, email, department.rows[0].id],
    );
    const userId = user.rows[0]?.id;
    if (!userId) throw new Error('Administrator account could not be created.');

    await client.query(
      `INSERT INTO core.user_accounts (user_id, username, password_hash)
       VALUES ($1, $2, $3)`,
      [userId, email, passwordHash],
    );
    const module = await client.query<{ id: string }>(
      `INSERT INTO core.modules (code, name, description)
       VALUES ('stock-system', 'ระบบสต็อก', 'สิทธิ์ของระบบจัดการสต็อก')
       ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
    );
    const moduleId = module.rows[0]?.id;
    if (!moduleId) throw new Error('Stock module could not be created.');

    const permissionIds = new Map<string, string>();
    for (const action of ['read', 'create', 'update', 'approve', 'export'] as const) {
      const permission = await client.query<{ id: string }>(
        `INSERT INTO core.permissions (module_id, action, code, description, domain)
         VALUES ($1, $2::core.permission_action, $3, $4, 'shared')
         ON CONFLICT (module_id, action) DO UPDATE SET code = EXCLUDED.code
         RETURNING id`,
        [moduleId, action, `inventory.${action}`, `สิทธิ์ ${action} สำหรับระบบสต็อก`],
      );
      const permissionId = permission.rows[0]?.id;
      if (permissionId) permissionIds.set(action, permissionId);
    }

    const roleIds = new Map<string, string>();
    for (const roleName of ['viewer', 'staff', 'admin'] as const) {
      const role = await client.query<{ id: string }>(
        `INSERT INTO core.roles (name, description, is_system_role)
         VALUES ($1, $2, true)
         ON CONFLICT (lower(name)) WHERE is_system_role = true
         DO UPDATE SET description = EXCLUDED.description
         RETURNING id`,
        [roleName, `บทบาท ${roleName} ของระบบสต็อก`],
      );
      const roleId = role.rows[0]?.id;
      if (roleId) roleIds.set(roleName, roleId);
    }

    for (const roleName of ['viewer', 'staff', 'admin'] as const) {
      const roleId = roleIds.get(roleName);
      if (!roleId) throw new Error('Default RBAC records could not be prepared.');
      for (const action of stockRolePermissions[roleName]) {
        const permissionId = permissionIds.get(action);
        if (!permissionId) throw new Error('Default stock permissions could not be prepared.');
        await client.query('INSERT INTO core.role_permissions (role_id, permission_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [roleId, permissionId]);
      }
    }
    const adminId = roleIds.get('admin');
    if (!adminId) throw new Error('Default administrator role could not be prepared.');
    await client.query('INSERT INTO core.user_roles (user_id, role_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [userId, adminId]);
    await client.query(
      `INSERT INTO core.audit_logs (actor_user_id, action, entity_type, entity_id, description)
       VALUES ($1, 'user.bootstrap', 'user', $1, 'Initial administrator created')`,
      [userId],
    );
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

await bootstrapAdministrator();
