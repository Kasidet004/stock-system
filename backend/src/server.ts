import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadEnvironment } from 'dotenv';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import Fastify, { type FastifyRequest } from 'fastify';
import { Pool } from 'pg';
import { PostgresAuthRepository } from './auth/repository.js';
import { registerAuthRoutes } from './auth/routes.js';
import { registerStockRoutes } from './api/stock.js';
import { registerAlertRoutes } from './api/alerts.js';
import { registerChatRoutes } from './api/chat.js';
import { registerNotificationRoutes } from './api/notifications.js';
import { PostgresStockRepository } from './repositories/stock-repository.js';
import { PostgresStockAdjustmentRepository } from './repositories/stock-adjustment-repository.js';
import { PostgresAlertRepository } from './repositories/alert-repository.js';
import { PostgresNotificationRepository } from './repositories/notification-repository.js';
import { StockAdjustmentService } from './services/stock-adjustment-service.js';
import { StockService } from './services/stock-service.js';
import { LowStockAlertService } from './services/low-stock-alert-service.js';
import { EmailSender } from './notifications/emailSender.js';
import { startAlertScheduler, stopAlertScheduler } from './jobs/scheduler.js';
import { ChatService } from './chatbot/chat-service.js';
import { PostgresChatbotToolHandlers } from './chatbot/tools/tool-handlers.js';
import { GeminiProvider } from './chatbot/llm/gemini-provider.js';
import { MockLlmProvider } from './chatbot/llm/mock-provider.js';

loadEnvironment({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../../.env') });

const rawDatabaseUrl = process.env.DATABASE_URL;
const rawLockoutPepper = process.env.AUTH_PEPPER;
if (!rawDatabaseUrl) throw new Error('DATABASE_URL is required.');
if (!rawLockoutPepper || rawLockoutPepper.length < 32) throw new Error('AUTH_PEPPER must contain at least 32 characters.');
const databaseUrl: string = rawDatabaseUrl;
const lockoutPepper: string = rawLockoutPepper;

const parseCsv = (value: string | undefined): string[] =>
  (value ?? '').split(',').map((entry) => entry.trim()).filter(Boolean);
const allowedEmailDomains = parseCsv(process.env.ALLOWED_EMAIL_DOMAINS);
const allowedOrigins = parseCsv(process.env.FRONTEND_ORIGINS);
const port = Number(process.env.PORT ?? '3000');
const host = process.env.HOST ?? '0.0.0.0';
const secureCookies = process.env.NODE_ENV === 'production';

const pool = new Pool({ connectionString: databaseUrl });
const authRepository = new PostgresAuthRepository(pool);
const app = Fastify({
  logger: {
    redact: {
      paths: ['req.headers.cookie', 'req.headers.authorization', 'req.body.password'],
      censor: '[REDACTED]',
    },
  },
  trustProxy: false,
});

app.addContentTypeParser('application/json', { parseAs: 'string' }, async (_req: FastifyRequest, body: string) => {
  if (body.trim() === '') {
    return {};
  }
  return JSON.parse(body);
});

app.setErrorHandler((error, _request, reply) => {
  app.log.error({ err: error }, 'Request failed');
  return reply.code(500).send({ message: 'ระบบขัดข้องชั่วคราว กรุณาลองใหม่ภายหลัง' });
});

async function startServer(): Promise<void> {
  await app.register(helmet, { contentSecurityPolicy: true });
  await app.register(cors, {
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      if (allowedOrigins.includes(origin)) return cb(null, true);
      try {
        const url = new URL(origin);
        if (
          url.hostname === 'localhost' ||
          url.hostname === '127.0.0.1' ||
          /^192\.168\.\d+\.\d+$/.test(url.hostname) ||
          /^10\.\d+\.\d+\.\d+$/.test(url.hostname) ||
          /^172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+$/.test(url.hostname)
        ) {
          return cb(null, true);
        }
      } catch {
        // ignore invalid URL
      }
      return cb(null, false);
    },
    credentials: true,
  });
  const notificationRepository = new PostgresNotificationRepository(pool);

  await registerAuthRoutes(app, {
    repository: authRepository,
    allowedEmailDomains,
    lockoutPepper,
    secureCookies,
  });
  await registerStockRoutes(app, {
    authRepository,
    stockService: new StockService(new PostgresStockRepository(pool)),
    adjustmentService: new StockAdjustmentService(new PostgresStockAdjustmentRepository(pool)),
    notificationRepository,
  });

  const alertRepository = new PostgresAlertRepository(pool);
  const emailSender = new EmailSender();
  const alertService = new LowStockAlertService(alertRepository, emailSender, 24, notificationRepository);

  await registerAlertRoutes(app, {
    authRepository,
    alertService,
    alertRepository,
  });

  await registerNotificationRoutes(app, {
    authRepository,
    notificationRepository,
  });

  // Initial sync of low-stock and out-of-stock items into notifications
  void notificationRepository.syncLowAndOutOfStockNotifications(true);

  startAlertScheduler(alertService, {
    onSuccess: (result) => app.log.info({ result }, 'Low stock alert scheduler executed successfully'),
    onError: (err) => app.log.error({ err }, 'Low stock alert scheduler encountered an error'),
  });

  const readOnlyDatabaseUrl = process.env.APP_READONLY_DATABASE_URL ?? databaseUrl;
  const readOnlyPool = new Pool({ connectionString: readOnlyDatabaseUrl });
  const toolHandlers = new PostgresChatbotToolHandlers(readOnlyPool);

  const geminiApiKey = process.env.GEMINI_API_KEY;
  const geminiModel = process.env.CHAT_MODEL;
  const llmProvider = geminiApiKey
    ? new GeminiProvider({ apiKey: geminiApiKey, ...(geminiModel ? { model: geminiModel } : {}) })
    : new MockLlmProvider();

  const chatService = new ChatService(llmProvider, toolHandlers);

  await registerChatRoutes(app, {
    authRepository,
    chatService,
  });

  app.addHook('onClose', async () => {
    stopAlertScheduler();
    await pool.end();
    await readOnlyPool.end();
  });

  try {
    await app.listen({ host, port });
  } catch (error) {
    app.log.error({ err: error }, 'Server failed to start');
    await app.close();
    process.exitCode = 1;
  }
}

void startServer();
