import type { LLMMessage, LLMResponse, ProviderConfig } from '../types';
import { BaseLLMProvider } from './base';

/**
 * Adapter for Google Gemini API.
 * Uses the Gemini-specific request format with query-param auth.
 */
export class GeminiProvider extends BaseLLMProvider {
  constructor(id: string, config: ProviderConfig, model?: string) {
    super(id, config, model);
  }

  async sendMessage(messages: LLMMessage[]): Promise<LLMResponse> {
    const apiKey = await this.getStoredApiKey();
    return this.sendMessageWithKey(messages, apiKey);
  }

  protected async sendMessageWithKey(messages: LLMMessage[], apiKey: string): Promise<LLMResponse> {
    const systemMessage = messages.find(m => m.role === 'system');
    const nonSystemMessages = messages.filter(m => m.role !== 'system');

    const url = `${this.baseUrl}/models/${this.model}:generateContent?key=${apiKey}`;

    const body: Record<string, unknown> = {
      contents: nonSystemMessages.map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      })),
      generationConfig: {
        maxOutputTokens: 4096,
      },
    };

    if (systemMessage) {
      body.system_instruction = {
        parts: [{ text: systemMessage.content }],
      };
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Gemini API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    const candidate = data.candidates?.[0];
    const content = candidate?.content?.parts?.[0]?.text ?? '';
    const usage = data.usageMetadata;

    return {
      content,
      tokensInput: usage?.promptTokenCount ?? 0,
      tokensOutput: usage?.candidatesTokenCount ?? 0,
      model: this.model,
      provider: 'gemini',
    };
  }
}
