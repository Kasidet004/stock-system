import type {
  LlmProvider,
  LlmChatRequest,
  LlmChatResponse,
} from './provider.js';

export class MockLlmProvider implements LlmProvider {
  private responsesQueue: LlmChatResponse[] = [];
  public recordedRequests: LlmChatRequest[] = [];
  public customHandler?: (req: LlmChatRequest) => Promise<LlmChatResponse>;

  enqueueResponse(response: LlmChatResponse): void {
    this.responsesQueue.push(response);
  }

  async chat(request: LlmChatRequest): Promise<LlmChatResponse> {
    this.recordedRequests.push(request);

    if (this.customHandler) {
      return this.customHandler(request);
    }

    if (this.responsesQueue.length > 0) {
      return this.responsesQueue.shift()!;
    }

    return {
      text: 'นี่คือคำตอบจำลองจาก MockLlmProvider',
      tokensUsed: { promptTokens: 10, candidatesTokens: 10, totalTokens: 20 },
    };
  }
}
