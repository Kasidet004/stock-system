import { randomUUID } from 'node:crypto';
import { GoogleGenAI, type FunctionDeclaration, type Schema, Type } from '@google/genai';
import type {
  LlmProvider,
  LlmChatRequest,
  LlmChatResponse,
  ToolDefinition,
} from './provider.js';

export interface GeminiProviderConfig {
  apiKey?: string;
  model?: string | undefined;
  maxRetries?: number;
}

export class GeminiProvider implements LlmProvider {
  private readonly client: GoogleGenAI;
  private readonly model: string;
  private readonly maxRetries: number;

  constructor(config?: GeminiProviderConfig) {
    const apiKey = config?.apiKey ?? process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is required to initialize GeminiProvider.');
    }

    this.model = config?.model ?? process.env.CHAT_MODEL ?? 'gemini-3.5-flash-lite';
    this.maxRetries = config?.maxRetries ?? 3;
    this.client = new GoogleGenAI({ apiKey });
  }

  private mapToolDeclarations(tools?: ToolDefinition[]): FunctionDeclaration[] | undefined {
    if (!tools || tools.length === 0) return undefined;

    return tools.map((tool) => ({
      name: tool.name,
      description: tool.description,
      parameters: {
        type: Type.OBJECT,
        description: tool.description,
        properties: Object.entries(tool.parameters.properties).reduce((acc, [key, prop]) => {
          let paramType = Type.STRING;
          if (prop.type === 'number' || prop.type === 'integer') paramType = Type.NUMBER;
          else if (prop.type === 'boolean') paramType = Type.BOOLEAN;
          else if (prop.type === 'array') paramType = Type.ARRAY;
          else if (prop.type === 'object') paramType = Type.OBJECT;

          acc[key] = {
            type: paramType,
            description: prop.description,
            ...(prop.enum ? { enum: prop.enum } : {}),
          } as Schema;
          return acc;
        }, {} as Record<string, Schema>),
        required: tool.parameters.required ?? [],
      },
    }));
  }

  async chat(request: LlmChatRequest): Promise<LlmChatResponse> {
    const contents: Array<{ role: 'user' | 'model'; parts: Array<Record<string, unknown>> }> = [];

    // Map conversation messages
    for (const msg of request.messages) {
      if (msg.role === 'user') {
        contents.push({
          role: 'user',
          parts: [{ text: msg.content }],
        });
      } else if (msg.role === 'assistant') {
        contents.push({
          role: 'model',
          parts: [{ text: msg.content }],
        });
      }
    }

    // Append function call results if present
    if (request.toolResults && request.toolResults.length > 0) {
      contents.push({
        role: 'user',
        parts: request.toolResults.map((tr) => ({
          functionResponse: {
            name: tr.name,
            response: { output: tr.result },
          },
        })),
      });
    }

    const functionDeclarations = this.mapToolDeclarations(request.tools);

    const config: Record<string, unknown> = {
      ...(request.systemPrompt ? { systemInstruction: request.systemPrompt } : {}),
      ...(functionDeclarations ? { tools: [{ functionDeclarations }] } : {}),
      ...(typeof request.temperature === 'number' ? { temperature: request.temperature } : {}),
      ...(typeof request.maxOutputTokens === 'number' ? { maxOutputTokens: request.maxOutputTokens } : {}),
    };

    let attempt = 0;
    while (true) {
      try {
        const response = await this.client.models.generateContent({
          model: this.model,
          contents,
          config,
        });

        const text = response.text ?? null;
        const toolCalls = response.functionCalls
          ?.filter((fc): fc is typeof fc & { name: string } => typeof fc.name === 'string')
          .map((fc) => ({
            id: (fc as { id?: string }).id ?? randomUUID(),
            name: fc.name,
            args: (fc.args ?? {}) as Record<string, unknown>,
          }));

        const usage = response.usageMetadata;
        const tokensUsed = usage ? {
          promptTokens: usage.promptTokenCount ?? 0,
          candidatesTokens: usage.candidatesTokenCount ?? 0,
          totalTokens: usage.totalTokenCount ?? 0,
        } : undefined;

        const result: LlmChatResponse = {
          text,
          ...(toolCalls && toolCalls.length > 0 ? { toolCalls } : {}),
          ...(tokensUsed ? { tokensUsed } : {}),
        };

        return result;
      } catch (err: unknown) {
        attempt++;
        const errMessage = err instanceof Error ? err.message : String(err);
        const isRateLimit = errMessage.includes('429') ||
          errMessage.includes('RESOURCE_EXHAUSTED') ||
          (typeof err === 'object' && err !== null && 'status' in err && (err as { status: unknown }).status === 429);

        if (isRateLimit && attempt <= this.maxRetries) {
          const delayMs = Math.pow(2, attempt) * 1000;
          await new Promise((resolve) => setTimeout(resolve, delayMs));
          continue;
        }

        throw err;
      }
    }
  }
}
