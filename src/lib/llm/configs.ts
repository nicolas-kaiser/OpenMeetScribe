import type { ProviderType } from '../../types';
import type { ProviderConfig } from './types';

export const PROVIDER_CONFIGS: Record<ProviderType, ProviderConfig> = {
  anthropic: {
    type: 'anthropic',
    name: 'Anthropic Claude',
    baseUrl: 'https://api.anthropic.com/v1/messages',
    models: ['claude-sonnet-4-20250514', 'claude-haiku-4-5-20251001'],
    defaultModel: 'claude-sonnet-4-20250514',
    authType: 'x-api-key',
    authHeader: 'x-api-key',
    pricing: {
      'claude-sonnet-4-20250514': [3, 15],
      'claude-haiku-4-5-20251001': [0.80, 4],
    },
  },
  mistral: {
    type: 'mistral',
    name: 'Mistral AI',
    baseUrl: 'https://api.mistral.ai/v1/chat/completions',
    models: ['mistral-large-latest', 'mistral-medium-latest', 'mistral-small-latest'],
    defaultModel: 'mistral-large-latest',
    authType: 'bearer',
    pricing: {
      'mistral-large-latest': [2, 6],
      'mistral-small-latest': [0.1, 0.3],
    },
  },
  deepseek: {
    type: 'deepseek',
    name: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com/v1/chat/completions',
    models: ['deepseek-chat', 'deepseek-reasoner'],
    defaultModel: 'deepseek-chat',
    authType: 'bearer',
    pricing: {
      'deepseek-chat': [0.14, 0.28],
      'deepseek-reasoner': [0.55, 2.19],
    },
  },
  qwen: {
    type: 'qwen',
    name: 'Qwen (Alibaba)',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
    models: ['qwen-plus', 'qwen-max', 'qwen-turbo'],
    defaultModel: 'qwen-plus',
    authType: 'bearer',
    pricing: {
      'qwen-plus': [0.80, 2],
      'qwen-max': [2, 6],
    },
  },
  gemini: {
    type: 'gemini',
    name: 'Google Gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    models: ['gemini-2.5-pro', 'gemini-2.5-flash'],
    defaultModel: 'gemini-2.5-flash',
    authType: 'query-param',
    pricing: {
      'gemini-2.5-pro': [1.25, 10],
      'gemini-2.5-flash': [0.15, 0.60],
    },
  },
  custom: {
    type: 'custom',
    name: 'Custom Endpoint',
    baseUrl: '',
    models: [],
    defaultModel: '',
    authType: 'none',
    pricing: {},
  },
};
