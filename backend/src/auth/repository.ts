import type { Pool } from 'pg';

export interface LoginCandidate {
  userId: string;
  name: string | null;
  email: string;
  departmentId: string | null;
  active: boolean;
  passwordHash: string | null;
}

export interface SessionPrincipal {
  userId: string;
  name: string | null;
  email: string;
  departmentId: string | null;
  roles: string[];
  permissions: string[];
}

export interface AuthRepository {
  isLoginLocked(emailHash: string): Promise<boolean>;
  recordFailedLogin(emailHash: string): Promise<void>;
  clearLoginFailures(emailHash: string): Promise<void>;
  findLoginCandidate(email: string): Promise<LoginCandidate | null>;
  recordLogin(userId: string | null, success: boolean, ipAddress: string | null): Promise<void>;
  createSession(userId: string, accessHash: string, refreshHash: string, accessExpiresAt: Date, refreshExpiresAt: Date): Promise<void>;
  findActiveSession(accessHash: string): Promise<SessionPrincipal | null>;
  rotateRefreshSession(oldRefreshHash: string, accessHash: string, refreshHash: string, accessExpiresAt: Date, refreshExpiresAt: Date): Promise<SessionPrincipal | null>;
  revokeSession(accessHash: string): Promise<void>;
  revokeSessionByRefreshHash(refreshHash: string): Promise<void>;
  loadPrincipal(userId: string): Promise<SessionPrincipal | null>;
}

/** PostgreSQL-backed auth repository using only the existing identity and RBAC tables. */
export class PostgresAuthRepository implements AuthRepository {
  constructor(private readonly pool: Pool) {}

  async isLoginLocked(emailHash: string): Promise<boolean> {
    const result = await this.pool.query<{ locked: boolean }>(
      `SELECT COALESCE(locked_until > now(), false) AS locked
       FROM stock_app.auth_login_attempts WHERE email_hash = $1`,
      [emailHash],
    );
    return result.rows[0]?.locked ?? false;
  }

  async recordFailedLogin(emailHash: string): Promise<void> {
    await this.pool.query(
      `INSERT INTO stock_app.auth_login_attempts (email_hash, failed_attempts)
       VALUES ($1, 1)
       ON CONFLICT (email_hash) DO UPDATE SET
         failed_attempts = CASE
           WHEN stock_app.auth_login_attempts.locked_until IS NOT NULL
             AND stock_app.auth_login_attempts.locked_until <= now() THEN 1
           ELSE stock_app.auth_login_attempts.failed_attempts + 1
         END,
         locked_until = CASE
           WHEN (CASE
             WHEN stock_app.auth_login_attempts.locked_until IS NOT NULL
               AND stock_app.auth_login_attempts.locked_until <= now() THEN 1
             ELSE stock_app.auth_login_attempts.failed_attempts + 1
           END) >= 5 THEN now() + interval '15 minutes'
           ELSE NULL
         END,
         updated_at = now()`,
      [emailHash],
    );
  }

  async clearLoginFailures(emailHash: string): Promise<void> {
    await this.pool.query(
      `UPDATE stock_app.auth_login_attempts SET failed_attempts = 0, locked_until = NULL, updated_at = now()
       WHERE email_hash = $1`,
      [emailHash],
    );
  }

  async findLoginCandidate(email: string): Promise<LoginCandidate | null> {
    const result = await this.pool.query<LoginCandidate>(
      `SELECT u.id AS "userId", u.name, COALESCE(u.email, account.username) AS email,
              u.department_id AS "departmentId",
              u.is_active AS active, account.password_hash AS "passwordHash"
       FROM core.users AS u
       JOIN core.user_accounts AS account ON account.user_id = u.id
       WHERE lower(account.username) = lower($1)
          OR (u.email IS NOT NULL AND lower(u.email) = lower($1))
       LIMIT 1`,
      [email],
    );
    return result.rows[0] ?? null;
  }

  async recordLogin(userId: string | null, success: boolean, ipAddress: string | null): Promise<void> {
    await this.pool.query(
      `INSERT INTO core.audit_logs (actor_user_id, action, entity_type, entity_id, description, severity, ip_address)
       VALUES ($1, $2, 'auth', $1, $3, $4::core.audit_severity, $5::inet)`,
      [userId, success ? 'login.success' : 'login.failure', success ? 'Successful authentication' : 'Failed authentication', success ? 'info' : 'warning', ipAddress],
    );
    if (success && userId) {
      await this.pool.query('UPDATE core.users SET last_login_at = now() WHERE id = $1', [userId]);
      await this.pool.query('UPDATE core.user_accounts SET last_login_at = now(), updated_at = now() WHERE user_id = $1', [userId]);
    }
  }

  async createSession(userId: string, accessHash: string, refreshHash: string, accessExpiresAt: Date, refreshExpiresAt: Date): Promise<void> {
    await this.pool.query(
      `INSERT INTO stock_app.auth_sessions (user_id, access_token_hash, refresh_token_hash, access_expires_at, refresh_expires_at)
       VALUES ($1, $2, $3, $4, $5)`,
      [userId, accessHash, refreshHash, accessExpiresAt, refreshExpiresAt],
    );
  }

  async findActiveSession(accessHash: string): Promise<SessionPrincipal | null> {
    const result = await this.pool.query<{ userId: string }>(
      `SELECT user_id AS "userId" FROM stock_app.auth_sessions
       WHERE access_token_hash = $1 AND revoked_at IS NULL AND access_expires_at > now()`,
      [accessHash],
    );
    const userId = result.rows[0]?.userId;
    return userId ? this.loadPrincipal(userId) : null;
  }

  async rotateRefreshSession(oldRefreshHash: string, accessHash: string, refreshHash: string, accessExpiresAt: Date, refreshExpiresAt: Date): Promise<SessionPrincipal | null> {
    const result = await this.pool.query<{ userId: string }>(
      `UPDATE stock_app.auth_sessions
       SET access_token_hash = $2, refresh_token_hash = $3, access_expires_at = $4, refresh_expires_at = $5
       WHERE refresh_token_hash = $1 AND revoked_at IS NULL AND refresh_expires_at > now()
       RETURNING user_id AS "userId"`,
      [oldRefreshHash, accessHash, refreshHash, accessExpiresAt, refreshExpiresAt],
    );
    const userId = result.rows[0]?.userId;
    return userId ? this.loadPrincipal(userId) : null;
  }

  async revokeSession(accessHash: string): Promise<void> {
    await this.pool.query(
      `UPDATE stock_app.auth_sessions SET revoked_at = now()
       WHERE access_token_hash = $1 AND revoked_at IS NULL`,
      [accessHash],
    );
  }

  async revokeSessionByRefreshHash(refreshHash: string): Promise<void> {
    await this.pool.query(
      `UPDATE stock_app.auth_sessions SET revoked_at = now()
       WHERE refresh_token_hash = $1 AND revoked_at IS NULL`,
      [refreshHash],
    );
  }

  async loadPrincipal(userId: string): Promise<SessionPrincipal | null> {
    const userResult = await this.pool.query<Omit<SessionPrincipal, 'roles' | 'permissions'>>(
      `SELECT u.id AS "userId", u.name, COALESCE(u.email, account.username, '') AS email,
              u.department_id AS "departmentId"
       FROM core.users u
       LEFT JOIN core.user_accounts account ON account.user_id = u.id
       WHERE u.id = $1 AND u.is_active = true`,
      [userId],
    );
    const user = userResult.rows[0];
    if (!user) return null;
    const accessResult = await this.pool.query<{ role: string; permission: string }>(
      `SELECT DISTINCT role.name AS role, permission.code AS permission
       FROM core.user_roles AS user_role
       JOIN core.roles AS role ON role.id = user_role.role_id
       LEFT JOIN core.role_permissions AS role_permission ON role_permission.role_id = role.id
       LEFT JOIN core.permissions AS permission ON permission.id = role_permission.permission_id
       WHERE user_role.user_id = $1`,
      [userId],
    );
    return {
      ...user,
      roles: [...new Set(accessResult.rows.map((row) => row.role))],
      permissions: [...new Set(accessResult.rows.flatMap((row) => row.permission ? [row.permission] : []))],
    };
  }
}
