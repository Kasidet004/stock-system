import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import type { SessionLookupRepository } from '../auth/guard.js';
import { createAuthenticationGuard } from '../auth/guard.js';
import type { PostgresNotificationRepository } from '../repositories/notification-repository.js';

export interface NotificationRouteOptions {
  authRepository: SessionLookupRepository;
  notificationRepository: PostgresNotificationRepository;
}

const notificationParamSchema = z.object({
  id: z.string().uuid('รหัสการแจ้งเตือนไม่ถูกต้อง'),
});

const listQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(30),
});

export async function registerNotificationRoutes(
  app: FastifyInstance,
  options: NotificationRouteOptions,
): Promise<void> {
  const authGuard = createAuthenticationGuard(options.authRepository);

  // GET /api/notifications - Get list of notifications for the logged in user
  app.get('/api/notifications', { preHandler: authGuard }, async (request, reply) => {
    const principal = request.authPrincipal;
    if (!principal) return reply.code(401).send({ message: 'กรุณาเข้าสู่ระบบ' });

    // Sync out-of-stock and low-stock alerts into in-app notifications
    await options.notificationRepository.syncLowAndOutOfStockNotifications();

    const queryParsed = listQuerySchema.safeParse(request.query);
    const limit = queryParsed.success ? queryParsed.data.limit : 30;

    const [notifications, unreadCount] = await Promise.all([
      options.notificationRepository.getUserNotifications(principal.userId, limit),
      options.notificationRepository.getUnreadCount(principal.userId),
    ]);

    return reply.send({ notifications, unreadCount });
  });

  // GET /api/notifications/unread-count - Lightweight polling endpoint for notification badge
  app.get('/api/notifications/unread-count', { preHandler: authGuard }, async (request, reply) => {
    const principal = request.authPrincipal;
    if (!principal) return reply.code(401).send({ message: 'กรุณาเข้าสู่ระบบ' });

    // Sync out-of-stock and low-stock alerts into in-app notifications
    await options.notificationRepository.syncLowAndOutOfStockNotifications();

    const unreadCount = await options.notificationRepository.getUnreadCount(principal.userId);
    return reply.send({ unreadCount });
  });

  // PATCH /api/notifications/:id/read - Mark single notification as read
  app.patch<{ Params: { id: string } }>('/api/notifications/:id/read', { preHandler: authGuard }, async (request, reply) => {
    const principal = request.authPrincipal;
    if (!principal) return reply.code(401).send({ message: 'กรุณาเข้าสู่ระบบ' });

    const paramParsed = notificationParamSchema.safeParse(request.params);
    if (!paramParsed.success) {
      return reply.code(400).send({ message: 'รหัสการแจ้งเตือนไม่ถูกต้อง' });
    }

    const updated = await options.notificationRepository.markAsRead(paramParsed.data.id, principal.userId);
    if (!updated) {
      return reply.code(404).send({ message: 'ไม่พบการแจ้งเตือนนี้' });
    }

    return reply.send({ success: true });
  });

  // POST /api/notifications/read-all - Mark all user notifications as read
  app.post('/api/notifications/read-all', { preHandler: authGuard }, async (request, reply) => {
    const principal = request.authPrincipal;
    if (!principal) return reply.code(401).send({ message: 'กรุณาเข้าสู่ระบบ' });

    const count = await options.notificationRepository.markAllAsRead(principal.userId);
    return reply.send({ success: true, count });
  });
}
