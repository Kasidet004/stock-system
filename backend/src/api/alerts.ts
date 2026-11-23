import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import type { SessionLookupRepository } from '../auth/guard.js';
import { createPermissionGuard } from '../auth/guard.js';
import type { LowStockAlertService } from '../services/low-stock-alert-service.js';
import type { IAlertRepository } from '../repositories/alert-repository.js';

export interface AlertRouteOptions {
  authRepository: SessionLookupRepository;
  alertService: LowStockAlertService;
  alertRepository: IAlertRepository;
}

const paginationQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).default(0),
});

const triggerCheckBodySchema = z.object({
  force: z.boolean().optional().default(false),
}).strict();

export async function registerAlertRoutes(app: FastifyInstance, options: AlertRouteOptions): Promise<void> {
  const readGuard = createPermissionGuard(options.authRepository, 'inventory.read');
  const approveGuard = createPermissionGuard(options.authRepository, 'inventory.approve');

  // GET /api/alerts/history - View past alert delivery logs
  app.get('/api/alerts/history', { preHandler: [readGuard] }, async (request: FastifyRequest, reply: FastifyReply) => {
    const query = paginationQuerySchema.safeParse(request.query);
    if (!query.success) {
      return reply.code(400).send({ message: 'พารามิเตอร์การแบ่งหน้าไม่ถูกต้อง' });
    }

    const history = await options.alertRepository.getAlertHistory(query.data.limit, query.data.offset);
    return reply.code(200).send({
      items: history,
      limit: query.data.limit,
      offset: query.data.offset,
    });
  });

  // POST /api/alerts/check - Trigger an immediate low-stock evaluation & alert dispatch
  app.post('/api/alerts/check', { preHandler: [approveGuard] }, async (request: FastifyRequest, reply: FastifyReply) => {
    const bodyResult = triggerCheckBodySchema.safeParse(request.body ?? {});
    if (!bodyResult.success) {
      return reply.code(400).send({ message: 'ข้อมูลคำขอไม่ถูกต้อง' });
    }

    try {
      const result = await options.alertService.checkAndDispatchAlerts({
        force: bodyResult.data.force,
      });

      return reply.code(200).send({
        message: 'ดำเนินการตรวจสอบสต็อกต่ำเรียบร้อยแล้ว',
        result,
      });
    } catch (err) {
      request.log.error({ err }, 'Manual low-stock alert trigger failed');
      return reply.code(500).send({ message: 'เกิดข้อผิดพลาดในการตรวจสอบสต็อกต่ำ' });
    }
  });
}
