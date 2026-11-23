import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { z } from 'zod';
import type { SessionLookupRepository } from '../auth/guard.js';
import { createPermissionGuard } from '../auth/guard.js';
import type { ChatService } from '../chatbot/chat-service.js';

export interface ChatRouteOptions {
  authRepository: SessionLookupRepository;
  chatService: ChatService;
}

const chatMessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().max(1000),
});

const chatRequestBodySchema = z.object({
  message: z.string().trim().min(1, 'กรุณาระบุข้อความ').max(1000, 'ข้อความยาวเกินกำหนด (สูงสุด 1,000 ตัวอักษร)'),
  history: z.array(chatMessageSchema).max(20).optional(),
}).strict();

export async function registerChatRoutes(app: FastifyInstance, options: ChatRouteOptions): Promise<void> {
  const readGuard = createPermissionGuard(options.authRepository, 'inventory.read');

  app.post('/api/chat', { preHandler: [readGuard] }, async (request: FastifyRequest, reply: FastifyReply) => {
    const parseResult = chatRequestBodySchema.safeParse(request.body);
    if (!parseResult.success) {
      const errorMessage = parseResult.error.issues[0]?.message ?? 'ข้อมูลคำขอไม่ถูกต้อง';
      return reply.code(400).send({ message: errorMessage });
    }

    const principal = request.authPrincipal;

    try {
      const result = await options.chatService.processMessage({
        message: parseResult.data.message,
        history: parseResult.data.history,
        userContext: principal ? {
          userId: principal.userId,
          name: principal.name,
          roles: principal.roles,
        } : undefined,
      });

      return reply.code(200).send({
        reply: result.reply,
        tokensUsed: result.tokensUsed,
        toolCallsCount: result.toolCallsCount,
      });
    } catch (err) {
      request.log.error({ err }, 'Chatbot processing failed');
      const msg = err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการประมวลผลคำตอบ';
      return reply.code(500).send({ message: msg });
    }
  });
}
