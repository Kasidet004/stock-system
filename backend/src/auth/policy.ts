
import { createHmac } from 'node:crypto';

export interface AuthorizationContext {
  permissions: readonly string[];
  departmentId: string | null;
  isAdmin?: boolean;
}

/** Normalizes an email login identifier before database lookup. */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Creates a non-reversible login identifier for short-term lockout storage. */
export function hashLoginIdentifier(email: string, pepper: string): string {
  return createHmac('sha256', pepper).update(normalizeEmail(email)).digest('hex');
}

/** Requires an exact domain match; an empty allowlist denies access unless '*' is present. */
export function isAllowedEmailDomain(email: string, allowedDomains: readonly string[]): boolean {
  if (allowedDomains.includes('*')) return true;
  const normalizedEmail = normalizeEmail(email);
  const separator = normalizedEmail.lastIndexOf('@');
  if (separator <= 0 || separator === normalizedEmail.length - 1) return false;

  const domain = normalizedEmail.slice(separator + 1);
  return allowedDomains.some((allowed) => allowed.trim().toLowerCase() === domain);
}

/** Checks an existing permission and enforces department scope for non-admins. */
export function isAuthorized(
  context: AuthorizationContext,
  requiredPermission: string,
  resourceDepartmentId: string | null,
): boolean {
  if (!context.permissions.includes(requiredPermission)) return false;
  if (context.isAdmin) return true;
  return context.departmentId !== null && resourceDepartmentId === context.departmentId;
}

