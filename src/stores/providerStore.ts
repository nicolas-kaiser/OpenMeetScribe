import { create } from 'zustand';
import type { AuthType, ProviderRecord, ProviderType } from '../types';
import { providersRepo } from '../lib/db';
import { storeApiKey, deleteApiKey } from '../lib/llm/keystore';

interface ProviderStore {
  providers: ProviderRecord[];
  defaultProvider: ProviderRecord | null;

  loadProviders: () => void;
  createProvider: (data: {
    type: ProviderType;
    name: string;
    baseUrl: string;
    model: string;
    authType: AuthType;
    apiKey: string;
    isDefault?: boolean;
  }) => Promise<ProviderRecord>;
  updateProvider: (id: string, data: Partial<{ name: string; baseUrl: string; model: string; authType: AuthType; isDefault: boolean }>) => void;
  updateApiKey: (id: string, apiKey: string) => Promise<void>;
  deleteProvider: (id: string) => Promise<void>;
  setDefaultProvider: (id: string) => void;
}

export const useProviderStore = create<ProviderStore>((set, get) => ({
  providers: [],
  defaultProvider: null,

  loadProviders: () => {
    const providers = providersRepo.getAllProviders();
    const defaultProvider = providersRepo.getDefaultProvider();
    set({ providers, defaultProvider });
  },

  createProvider: async (data) => {
    const provider = providersRepo.createProvider({
      type: data.type,
      name: data.name,
      baseUrl: data.baseUrl,
      model: data.model,
      authType: data.authType,
      isDefault: data.isDefault,
    });
    await storeApiKey(provider.id, data.apiKey);
    get().loadProviders();
    return provider;
  },

  updateProvider: (id, data) => {
    providersRepo.updateProvider(id, data);
    get().loadProviders();
  },

  updateApiKey: async (id, apiKey) => {
    await storeApiKey(id, apiKey);
  },

  deleteProvider: async (id) => {
    await deleteApiKey(id);
    providersRepo.deleteProvider(id);
    get().loadProviders();
  },

  setDefaultProvider: (id) => {
    providersRepo.updateProvider(id, { isDefault: true });
    get().loadProviders();
  },
}));
