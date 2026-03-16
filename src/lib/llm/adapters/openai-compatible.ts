import type { LLMMessage, LLMResponse, ProviderConfig } from '../types';
import { BaseLLMProvider } from './base';

/**
 * Adapter for OpenAI-compatible APIs (Mistral, DeepSeek, Qwen, Custom).
 */
export class OpenAICompatibleProvider extends BaseLLMProvider {
  constructor(id: string, config: ProviderConfig, model?: string) {
    super(id, config, model);
  }

  async sendMessage(messages: LLMMessage[]): Promise<LLMResponse> {
    const apiKey = await this.getStoredApiKey();
    return this.sendMessageWithKey(messages, apiKey);
  }

  protected async sendMessageWithKey(messages: LLMMessage[], apiKey: string): Promise<LLMResponse> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    };

    const body = JSON.stringify({
      model: this.model,
      messages: messages.map(m => ({
        role: m.role,
        content: m.content,
      })),
      max_tokens: 4096,
      stream: false,
    });

    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers,
      body,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`${this.name} API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    const choice = data.choices?.[0];

    return {
      content: choice?.message?.content ?? '',
      tokensInput: data.usage?.prompt_tokens ?? 0,
      tokensOutput: data.usage?.completion_tokens ?? 0,
      model: this.model,
      provider: this.type,
    };
  }

  async *streamMessage(messages: LLMMessage[]): AsyncGenerator<string, LLMResponse> {
    const apiKey = await this.getStoredApiKey();
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    };

    const body = JSON.stringify({
      model: this.model,
      messages: messages.map(m => ({
        role: m.role,
        content: m.content,
      })),
      max_tokens: 4096,
      stream: true,
    });

    const response = await fetch(this.baseUrl, {
      method: 'POST',
      headers,
      body,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`${this.name} API error (${response.status}): ${errorText}`);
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
        if (data === '[DONE]') continue;

        try {
          const parsed = JSON.parse(data);
          const delta = parsed.choices?.[0]?.delta?.content;
          if (delta) {
            fullContent += delta;
            yield delta;
          }
          if (parsed.usage) {
            tokensIn = parsed.usage.prompt_tokens ?? 0;
            tokensOut = parsed.usage.completion_tokens ?? 0;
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
      provider: this.type,
    };
  }
}
