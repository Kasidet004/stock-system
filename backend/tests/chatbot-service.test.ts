import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ChatService } from '../src/chatbot/chat-service.js';
import { MockLlmProvider } from '../src/chatbot/llm/mock-provider.js';
import type { ChatbotToolHandlers } from '../src/chatbot/tools/tool-handlers.js';

class MockToolHandlers implements ChatbotToolHandlers {
  public executedCalls: Array<{ name: string; args: Record<string, unknown> }> = [];

  async execute(name: string, args: Record<string, unknown>): Promise<unknown> {
    this.executedCalls.push({ name, args });
    if (name === 'get_stock') {
      return {
        found: true,
        items: [
          {
            part_no: 'BRG-001',
            part_name: 'ลูกปืนตลับ',
            quantity_on_hand: '15.000',
            reorder_point: '5.000',
          },
        ],
      };
    }
    return { error: 'Unknown tool' };
  }
}

test('ChatService runs multi-turn tool calling and returns final text', async () => {
  const mockLlm = new MockLlmProvider();
  const mockTools = new MockToolHandlers();
  const service = new ChatService(mockLlm, mockTools);

  // Turn 1: Model asks to call get_stock
  mockLlm.enqueueResponse({
    text: null,
    toolCalls: [
      {
        id: 'call-1',
        name: 'get_stock',
        args: { query: 'BRG-001' },
      },
    ],
    tokensUsed: { promptTokens: 20, candidatesTokens: 10, totalTokens: 30 },
  });

  // Turn 2: Model receives tool result and provides final text
  mockLlm.enqueueResponse({
    text: 'สินค้าลูกปืนตลับ (รหัส BRG-001) มีจำนวนคงเหลือ 15.000 ชิ้นครับ',
    tokensUsed: { promptTokens: 35, candidatesTokens: 15, totalTokens: 50 },
  });

  const response = await service.processMessage({
    message: 'ขอดูสต็อกสินค้า BRG-001 หน่อยครับ',
  });

  assert.equal(response.toolCallsCount, 1);
  assert.ok(response.reply.includes('15.000'));
  assert.equal(mockTools.executedCalls.length, 1);
  assert.equal(mockTools.executedCalls[0].name, 'get_stock');
  assert.equal(mockTools.executedCalls[0].args.query, 'BRG-001');

  // Verify token accumulation
  assert.ok(response.tokensUsed);
  assert.equal(response.tokensUsed.totalTokens, 80);
});

test('ChatService validates message length and rejects oversized input', async () => {
  const mockLlm = new MockLlmProvider();
  const mockTools = new MockToolHandlers();
  const service = new ChatService(mockLlm, mockTools, { maxMessageLength: 50 });

  await assert.rejects(
    () => service.processMessage({ message: 'a'.repeat(51) }),
    /ข้อความยาวเกินกำหนด/,
  );

  await assert.rejects(
    () => service.processMessage({ message: '   ' }),
    /ข้อความต้องไม่ว่างเปล่า/,
  );
});

test('ChatService bounds conversation history to maxHistoryLength', async () => {
  const mockLlm = new MockLlmProvider();
  const mockTools = new MockToolHandlers();
  const service = new ChatService(mockLlm, mockTools, { maxHistoryLength: 4 });

  mockLlm.enqueueResponse({ text: 'คำตอบทดสอบ' });

  const longHistory = [
    { role: 'user' as const, content: 'msg 1' },
    { role: 'assistant' as const, content: 'msg 2' },
    { role: 'user' as const, content: 'msg 3' },
    { role: 'assistant' as const, content: 'msg 4' },
    { role: 'user' as const, content: 'msg 5' },
    { role: 'assistant' as const, content: 'msg 6' },
  ];

  await service.processMessage({
    message: 'msg 7',
    history: longHistory,
  });

  const recorded = mockLlm.recordedRequests[0];
  // 4 history items + 1 current message = 5 messages total
  assert.equal(recorded.messages.length, 5);
  assert.equal(recorded.messages[0].content, 'msg 3');
  assert.equal(recorded.messages[4].content, 'msg 7');
});

test('ChatService handles rate limit and quota exhaustion gracefully', async () => {
  const mockLlm = new MockLlmProvider();
  const mockTools = new MockToolHandlers();
  const service = new ChatService(mockLlm, mockTools);

  mockLlm.customHandler = async () => {
    throw new Error('429 RESOURCE_EXHAUSTED: Rate limit exceeded or free tier quota exhausted');
  };

  const response = await service.processMessage({
    message: 'สวัสดีครับ',
  });

  assert.ok(response.reply.includes('ระบบแชตบอทมีผู้ใช้งานจำนวนมากหรือโควตาชั่วคราวเต็ม'));
});

test('ChatService caps excessive tool turn loops', async () => {
  const mockLlm = new MockLlmProvider();
  const mockTools = new MockToolHandlers();
  const service = new ChatService(mockLlm, mockTools, { maxToolTurns: 2 });

  // Model keeps returning tool calls in an infinite loop
  mockLlm.customHandler = async () => ({
    text: null,
    toolCalls: [{ id: 'loop-call', name: 'get_stock', args: { query: 'test' } }],
  });

  const response = await service.processMessage({
    message: 'วนลูปเรื่อยๆ',
  });

  assert.ok(response.reply.includes('ใช้ขั้นตอนเกินกำหนด'));
  assert.equal(response.toolCallsCount, 2);
});
