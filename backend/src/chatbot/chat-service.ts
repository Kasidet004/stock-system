import type { LlmProvider, ChatMessage, ToolResult, ToolCall } from './llm/provider.js';
import { chatbotTools } from './tools/tool-definitions.js';
import type { ChatbotToolHandlers } from './tools/tool-handlers.js';
import { CHATBOT_SYSTEM_PROMPT } from './system-prompt.js';

export interface ChatServiceOptions {
  maxMessageLength?: number;
  maxHistoryLength?: number;
  maxToolTurns?: number;
}

export interface ChatRequestInput {
  message: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }> | undefined;
  userContext?: {
    userId: string;
    name: string | null;
    roles: string[];
  } | undefined;
}

export interface ChatServiceResponse {
  reply: string;
  tokensUsed?: {
    promptTokens: number;
    candidatesTokens: number;
    totalTokens: number;
  };
  toolCallsCount: number;
}

export class ChatService {
  private readonly maxMessageLength: number;
  private readonly maxHistoryLength: number;
  private readonly maxToolTurns: number;

  constructor(
    private readonly llmProvider: LlmProvider,
    private readonly toolHandlers: ChatbotToolHandlers,
    options?: ChatServiceOptions,
  ) {
    this.maxMessageLength = options?.maxMessageLength ?? 1000;
    this.maxHistoryLength = options?.maxHistoryLength ?? 20;
    this.maxToolTurns = options?.maxToolTurns ?? 5;
  }

  async processMessage(input: ChatRequestInput): Promise<ChatServiceResponse> {
    const rawMessage = (input.message ?? '').trim();
    if (!rawMessage) {
      throw new Error('ข้อความต้องไม่ว่างเปล่า');
    }
    if (rawMessage.length > this.maxMessageLength) {
      throw new Error(`ข้อความยาวเกินกำหนด (สูงสุด ${this.maxMessageLength} ตัวอักษร)`);
    }

    // Sanitize and limit history
    const rawHistory = input.history ?? [];
    const boundedHistory = rawHistory.slice(-this.maxHistoryLength).map((h) => ({
      role: h.role,
      content: (h.content ?? '').slice(0, this.maxMessageLength),
    }));

    const messages: ChatMessage[] = [
      ...boundedHistory,
      { role: 'user', content: rawMessage },
    ];

    let turns = 0;
    let toolCallsCount = 0;
    let accumulatedTokens = { promptTokens: 0, candidatesTokens: 0, totalTokens: 0 };
    let currentToolResults: ToolResult[] | undefined = undefined;

    while (turns < this.maxToolTurns) {
      turns++;

      let response;
      try {
        response = await this.llmProvider.chat({
          messages,
          systemPrompt: CHATBOT_SYSTEM_PROMPT,
          tools: chatbotTools,
          toolResults: currentToolResults,
          temperature: 0.2,
        });
      } catch (err: unknown) {
        const errMessage = err instanceof Error ? err.message : String(err);
        const isQuotaOrRateLimit =
          errMessage.includes('429') ||
          errMessage.includes('RESOURCE_EXHAUSTED') ||
          errMessage.includes('quota');

        if (isQuotaOrRateLimit) {
          return {
            reply: 'ระบบแชตบอทมีผู้ใช้งานจำนวนมากหรือโควตาชั่วคราวเต็ม กรุณารอสักครู่แล้วลองถามใหม่อีกครั้งครับ',
            toolCallsCount,
          };
        }

        throw err;
      }

      if (response.tokensUsed) {
        accumulatedTokens = {
          promptTokens: accumulatedTokens.promptTokens + response.tokensUsed.promptTokens,
          candidatesTokens: accumulatedTokens.candidatesTokens + response.tokensUsed.candidatesTokens,
          totalTokens: accumulatedTokens.totalTokens + response.tokensUsed.totalTokens,
        };
      }

      const requestedCalls: ToolCall[] = response.toolCalls ?? [];

      // If the model did not ask for any tools, return its final text
      if (requestedCalls.length === 0) {
        return {
          reply: response.text ?? 'ขออภัย ไม่สามารถประมวลผลคำตอบได้ในขณะนี้',
          tokensUsed: accumulatedTokens,
          toolCallsCount,
        };
      }

      // Execute each requested tool
      toolCallsCount += requestedCalls.length;
      const executedResults: ToolResult[] = [];

      for (const call of requestedCalls) {
        try {
          const result = await this.toolHandlers.execute(call.name, call.args);
          executedResults.push({
            id: call.id,
            name: call.name,
            result,
          });
        } catch (toolErr) {
          const errMsg = toolErr instanceof Error ? toolErr.message : String(toolErr);
          executedResults.push({
            id: call.id,
            name: call.name,
            result: { error: `เกิดข้อผิดพลาดในการดึงข้อมูล: ${errMsg}` },
          });
        }
      }

      currentToolResults = executedResults;
    }

    return {
      reply: 'ขออภัย การค้นหาข้อมูลใช้ขั้นตอนเกินกำหนด กรุณาระบุคำถามให้เจาะจงยิ่งขึ้น',
      tokensUsed: accumulatedTokens,
      toolCallsCount,
    };
  }
}
