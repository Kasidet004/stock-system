import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import cookie from '@fastify/cookie';
import Fastify from 'fastify';
import type { SessionPrincipal } from '../src/auth/repository.js';
import { registerChatRoutes } from '../src/api/chat.js';
import { ChatService } from '../src/chatbot/chat-service.js';
import { MockLlmProvider } from '../src/chatbot/llm/mock-provider.js';

const accessToken = 'chat-route-test-token';
const accessTokenHash = createHash('sha256').update(accessToken).digest('hex');

const viewerPrincipal: SessionPrincipal = {
  userId: 'user-viewer',
  name: 'Viewer User',
  email: 'viewer@company.local',
  departmentId: 'dept-1',
  roles: ['viewer'],
  permissions: ['inventory.read'],
};

const unauthorizedPrincipal: SessionPrincipal = {
  userId: 'user-unauth',
  name: 'Unauth User',
  email: 'unauth@company.local',
  departmentId: 'dept-1',
  roles: ['guest'],
  permissions: [],
};

async function buildTestChatApp(currentPrincipal: SessionPrincipal | null) {
  const app = Fastify();
  await app.register(cookie);

  const mockAuthRepo = {
    findActiveSession: async (hash: string) => {
      if (hash === accessTokenHash) return currentPrincipal;
      return null;
    },
  };

  const mockLlm = new MockLlmProvider();
  mockLlm.enqueueResponse({
    text: 'สวัสดีครับ มีอะไรให้ช่วยเกี่ยวกับสต็อกสินค้าไหมครับ',
    tokensUsed: { promptTokens: 10, candidatesTokens: 15, totalTokens: 25 },
  });

  const mockToolHandlers = {
    execute: async () => ({ found: true }),
  };

  const chatService = new ChatService(mockLlm, mockToolHandlers);

  await registerChatRoutes(app, {
    authRepository: mockAuthRepo,
    chatService,
  });

  return app;
}

test('POST /api/chat rejects requests without an active session cookie (401)', async () => {
  const app = await buildTestChatApp(null);
  const response = await app.inject({
    method: 'POST',
    url: '/api/chat',
    payload: { message: 'สวัสดี' },
  });
  assert.equal(response.statusCode, 401);
});

test('POST /api/chat rejects requests without inventory.read permission (403)', async () => {
  const app = await buildTestChatApp(unauthorizedPrincipal);
  const response = await app.inject({
    method: 'POST',
    url: '/api/chat',
    cookies: { stock_access: accessToken },
    payload: { message: 'สวัสดี' },
  });
  assert.equal(response.statusCode, 403);
});

test('POST /api/chat validates input body and rejects empty or invalid message (400)', async () => {
  const app = await buildTestChatApp(viewerPrincipal);

  // Empty string
  const emptyRes = await app.inject({
    method: 'POST',
    url: '/api/chat',
    cookies: { stock_access: accessToken },
    payload: { message: '   ' },
  });
  assert.equal(emptyRes.statusCode, 400);

  // Missing message field
  const missingRes = await app.inject({
    method: 'POST',
    url: '/api/chat',
    cookies: { stock_access: accessToken },
    payload: {},
  });
  assert.equal(missingRes.statusCode, 400);
});

test('POST /api/chat succeeds for authorized user and returns reply structure (200)', async () => {
  const app = await buildTestChatApp(viewerPrincipal);
  const response = await app.inject({
    method: 'POST',
    url: '/api/chat',
    cookies: { stock_access: accessToken },
    payload: { message: 'สอบถามสินค้าหน่อยครับ' },
  });

  assert.equal(response.statusCode, 200);
  const body = response.json();
  assert.ok(body.reply.includes('สวัสดีครับ'));
  assert.equal(body.toolCallsCount, 0);
  assert.ok(body.tokensUsed);
  assert.equal(body.tokensUsed.totalTokens, 25);
});
