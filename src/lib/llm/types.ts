import type { ProviderType } from '../../types';

export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMResponse {
  content: string;
  tokensInput: number;
  tokensOutput: number;
  model: string;
  provider: string;
}

export interface LLMProvider {
  id: string;
  type: ProviderType;
  name: string;
  baseUrl: string;
  model: string;
  sendMessage(messages: LLMMessage[]): Promise<LLMResponse>;
  streamMessage(messages: LLMMessage[]): AsyncGenerator<string, LLMResponse>;
  validateApiKey(apiKey: string): Promise<boolean>;
  listModels?(apiKey: string): Promise<string[]>;
  estimateTokens(text: string): number;
  estimateCost(tokensIn: number, tokensOut: number): number;
}

export interface ProviderConfig {
  type: ProviderType;
  name: string;
  baseUrl: string;
  models: string[];
  defaultModel: string;
  authType: 'bearer' | 'x-api-key' | 'query-param' | 'none';
  authHeader?: string;
  /** Pricing per 1M tokens [input, output] */
  pricing: Record<string, [number, number]>;
}
