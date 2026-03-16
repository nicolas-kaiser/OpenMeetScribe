import { create } from 'zustand';
import type { SupportedLanguage } from '../types';

interface SettingsStore {
  appLanguage: SupportedLanguage;
  transcriptionLanguage: SupportedLanguage;
  theme: 'light' | 'dark' | 'system';

  setAppLanguage: (lang: SupportedLanguage) => void;
  setTranscriptionLanguage: (lang: SupportedLanguage) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
}

export const useSettingsStore = create<SettingsStore>((set) => ({
  appLanguage: 'en',
  transcriptionLanguage: 'en',
  theme: 'system',

  setAppLanguage: (appLanguage) => set({ appLanguage }),
  setTranscriptionLanguage: (transcriptionLanguage) => set({ transcriptionLanguage }),
  setTheme: (theme) => set({ theme }),
}));
