import type { LLMMessage, LLMResponse, ProviderConfig } from '../types';
import { BaseLLMProvider } from './base';

/**
 * Adapter for Anthropic Claude API.
 * Uses the Anthropic-specific request format (system as top-level field).
 */
export class AnthropicProvider extends BaseLLMProvider {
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

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    };

    const body: Record<string, unknown> = {
      model: this.model,
      max_tokens: 4096,
      messages: nonSystemMessages.map(m => ({
        role: m.role,
        content: m.content,
      })),
    };

    if (systemMessage) {
      body.system = systemMessage.content;
    }

    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Anthropic API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();

    return {
      content: data.content?.[0]?.text ?? '',
      tokensInput: data.usage?.input_tokens ?? 0,
      tokensOutput: data.usage?.output_tokens ?? 0,
      model: this.model,
      provider: 'anthropic',
    };
  }

  async *streamMessage(messages: LLMMessage[]): AsyncGenerator<string, LLMResponse> {
    const apiKey = await this.getStoredApiKey();
    const systemMessage = messages.find(m => m.role === 'system');
    const nonSystemMessages = messages.filter(m => m.role !== 'system');

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    };

    const body: Record<string, unknown> = {
      model: this.model,
      max_tokens: 4096,
      stream: true,
      messages: nonSystemMessages.map(m => ({
        role: m.role,
        content: m.content,
      })),
    };

    if (systemMessage) {
      body.system = systemMessage.content;
    }

    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Anthropic API error (${response.status}): ${errorText}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('No response body reader available');
    }

    const decoder = new TextDecoder();
    let fullContent = '';
    let tokensIn = 0;
    let tokensOut = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n').filter(l => l.startsWith('data: '));

      for (const line of lines) {
        const data = line.slice(6).trim();
        try {
          const parsed = JSON.parse(data);
          if (parsed.type === 'content_block_delta') {
            const delta = parsed.delta?.text;
            if (delta) {
              fullContent += delta;
              yield delta;
            }
          }
          if (parsed.type === 'message_delta' && parsed.usage) {
            tokensOut = parsed.usage.output_tokens ?? 0;
          }
          if (parsed.type === 'message_start' && parsed.message?.usage) {
            tokensIn = parsed.message.usage.input_tokens ?? 0;
          }
        } catch {
          // Skip malformed chunks
        }
      }
    }

    return {
      content: fullContent,
      tokensInput: tokensIn,
      tokensOutput: tokensOut || this.estimateTokens(fullContent),
      model: this.model,
      provider: 'anthropic',
    };
  }
}
