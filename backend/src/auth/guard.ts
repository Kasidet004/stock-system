import { createHash } from 'node:crypto';
import type { preHandlerHookHandler } from 'fastify';
import type { SessionPrincipal } from './repository.js';

export interface SessionLookupRepository {
  findActiveSession(accessTokenHash: string): Promise<SessionPrincipal | null>;
}

declare module 'fastify' {
  interface FastifyRequest {
    authPrincipal: SessionPrincipal | null;
  }
}

/** Authenticates the access cookie and checks one existing RBAC permission. */
export function createPermissionGuard(
  repository: SessionLookupRepository,
  requiredPermission: string,
): preHandlerHookHandler {
  return async (request, reply) => {
    const accessToken = request.cookies?.stock_access;
    if (!accessToken) {
      await reply.code(401).send({ message: 'กรุณาเข้าสู่ระบบ' });
      return;
    }

    const accessTokenHash = createHash('sha256').update(accessToken).digest('hex');
    const principal = await repository.findActiveSession(accessTokenHash);
    if (!principal) {
      await reply.code(401).send({ message: 'กรุณาเข้าสู่ระบบ' });
      return;
    }

    request.authPrincipal = principal;
    if (!principal.permissions.includes(requiredPermission)) {
      await reply.code(403).send({ message: 'คุณไม่มีสิทธิ์ดำเนินการนี้' });
    }
  };
}

/** Authenticates the access cookie and sets the authPrincipal without checking specific permissions. */
export function createAuthenticationGuard(
  repository: SessionLookupRepository,
): preHandlerHookHandler {
  return async (request, reply) => {
    const accessToken = request.cookies?.stock_access;
    if (!accessToken) {
      await reply.code(401).send({ message: 'กรุณาเข้าสู่ระบบ' });
      return;
    }

    const accessTokenHash = createHash('sha256').update(accessToken).digest('hex');
    const principal = await repository.findActiveSession(accessTokenHash);
    if (!principal) {
      await reply.code(401).send({ message: 'กรุณาเข้าสู่ระบบ' });
      return;
    }

    request.authPrincipal = principal;
  };
}

