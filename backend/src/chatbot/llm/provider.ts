export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface ToolPropertySchema {
  type: string;
  description: string;
  enum?: string[];
}

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, ToolPropertySchema>;
    required?: string[];
  };
}

export interface ToolCall {
  id: string;
  name: string;
  args: Record<string, unknown>;
}

export interface ToolResult {
  id: string;
  name: string;
  result: unknown;
}

export interface LlmChatRequest {
  messages: ChatMessage[];
  systemPrompt?: string;
  tools?: ToolDefinition[];
  toolResults?: ToolResult[] | undefined;
  temperature?: number;
  maxOutputTokens?: number;
}

export interface LlmChatResponse {
  text: string | null;
  toolCalls?: ToolCall[];
  tokensUsed?: {
    promptTokens: number;
    candidatesTokens: number;
    totalTokens: number;
  };
}

export interface LlmProvider {
  chat(request: LlmChatRequest): Promise<LlmChatResponse>;
}
