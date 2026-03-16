import type { ProviderType } from '../../types';
import type { LLMProvider, ProviderConfig } from './types';
import { PROVIDER_CONFIGS } from './configs';
import { AnthropicProvider } from './adapters/anthropic';
import { GeminiProvider } from './adapters/gemini';
import { OpenAICompatibleProvider } from './adapters/openai-compatible';

export function createProvider(
  id: string,
  type: ProviderType,
  model?: string,
  customBaseUrl?: string,
): LLMProvider {
  const config: ProviderConfig = { ...PROVIDER_CONFIGS[type] };

  if (customBaseUrl) {
    config.baseUrl = customBaseUrl;
  }

  switch (type) {
    case 'anthropic':
      return new AnthropicProvider(id, config, model);
    case 'gemini':
      return new GeminiProvider(id, config, model);
    case 'mistral':
    case 'deepseek':
    case 'qwen':
    case 'custom':
      return new OpenAICompatibleProvider(id, config, model);
    default:
      throw new Error(`Unknown provider type: ${type}`);
  }
}
