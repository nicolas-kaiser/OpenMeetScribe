import type { ProviderType } from '../../../types';
import type { LLMMessage, LLMProvider, LLMResponse, ProviderConfig } from '../types';
import { getApiKey } from '../keystore';

export abstract class BaseLLMProvider implements LLMProvider {
  id: string;
  type: ProviderType;
  name: string;
  baseUrl: string;
  model: string;

  protected config: ProviderConfig;

  constructor(id: string, config: ProviderConfig, model?: string) {
    this.id = id;
    this.type = config.type;
    this.name = config.name;
    this.baseUrl = config.baseUrl;
    this.model = model || config.defaultModel;
    this.config = config;
  }

  abstract sendMessage(messages: LLMMessage[]): Promise<LLMResponse>;

  async *streamMessage(messages: LLMMessage[]): AsyncGenerator<string, LLMResponse> {
    // Default: fall back to non-streaming
    const response = await this.sendMessage(messages);
    yield response.content;
    return response;
  }

  async validateApiKey(apiKey: string): Promise<boolean> {
    try {
      const messages: LLMMessage[] = [
        { role: 'user', content: 'Hello' },
      ];
      await this.sendMessageWithKey(messages, apiKey);
      return true;
    } catch {
      return false;
    }
  }

  estimateTokens(text: string): number {
    // Rough estimation: ~4 chars per token
    return Math.ceil(text.length / 4);
  }

  estimateCost(tokensIn: number, tokensOut: number): number {
    const pricing = this.config.pricing[this.model];
    if (!pricing) return 0;
    const [inputPer1M, outputPer1M] = pricing;
    return (tokensIn / 1_000_000) * inputPer1M + (tokensOut / 1_000_000) * outputPer1M;
  }

  protected async getStoredApiKey(): Promise<string> {
    const key = await getApiKey(this.id);
    if (!key) {
      throw new Error(`No API key configured for provider ${this.name}`);
    }
    return key;
  }

  protected abstract sendMessageWithKey(messages: LLMMessage[], apiKey: string): Promise<LLMResponse>;
}
