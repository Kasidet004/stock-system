import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadEnvironment } from 'dotenv';
import { Pool } from 'pg';
import { hashPassword } from './password.js';

loadEnvironment({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../../../.env') });

async function seedTestUsers(): Promise<void> {
  const databaseUrl = process.env.SEED_DATABASE_URL;
  if (!databaseUrl) throw new Error('SEED_DATABASE_URL is required.');

  const pool = new Pool({ connectionString: databaseUrl });
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    const hash = await hashPassword('CirrusMarine2026!');
    const dept = await client.query<{ id: string }>('SELECT id FROM core.departments WHERE code = $1', ['WH']);
    const deptId = dept.rows[0]?.id;
    if (!deptId) throw new Error('WH department not found');

    const staffRole = await client.query<{ id: string }>('SELECT id FROM core.roles WHERE name = $1', ['staff']);
    const viewerRole = await client.query<{ id: string }>('SELECT id FROM core.roles WHERE name = $1', ['viewer']);
    const staffRoleId = staffRole.rows[0]?.id;
    const viewerRoleId = viewerRole.rows[0]?.id;
    if (!staffRoleId || !viewerRoleId) throw new Error('Roles not found');

    const accounts = [
      { name: 'Staff Cirrus Marine', email: 'staff@cirrusmarine.com', roleId: staffRoleId },
      { name: 'Viewer Cirrus Marine', email: 'viewer@cirrusmarine.com', roleId: viewerRoleId },
    ];

    for (const acc of accounts) {
      const existing = await client.query('SELECT id FROM core.users WHERE email = $1', [acc.email]);
      if (existing.rowCount === 0) {
        const ins = await client.query<{ id: string }>(
          'INSERT INTO core.users (name, email, department_id, is_active) VALUES ($1, $2, $3, true) RETURNING id',
          [acc.name, acc.email, deptId],
        );
        const userId = ins.rows[0]?.id;
        if (!userId) throw new Error('Failed to create user');
        await client.query(
          'INSERT INTO core.user_accounts (user_id, username, password_hash) VALUES ($1, $2, $3)',
          [userId, acc.email, hash],
        );
        await client.query(
          'INSERT INTO core.user_roles (user_id, role_id) VALUES ($1, $2)',
          [userId, acc.roleId],
        );
        console.log(`Created test user: ${acc.email}`);
      } else {
        console.log(`Test user already exists: ${acc.email}`);
      }
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

await seedTestUsers();
