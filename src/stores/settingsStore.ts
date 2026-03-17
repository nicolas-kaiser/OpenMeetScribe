import { create } from 'zustand';
import type { SupportedLanguage } from '../types';

export type WhisperModelSize = 'tiny' | 'base' | 'small';

interface SettingsStore {
  appLanguage: SupportedLanguage;
  transcriptionLanguage: SupportedLanguage;
  theme: 'light' | 'dark' | 'system';
  whisperModelPath: string | null;
  whisperModelSize: WhisperModelSize | null;

  setAppLanguage: (lang: SupportedLanguage) => void;
  setTranscriptionLanguage: (lang: SupportedLanguage) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setWhisperModelPath: (path: string | null) => void;
  setWhisperModelSize: (size: WhisperModelSize | null) => void;
}

export const useSettingsStore = create<SettingsStore>((set) => ({
  appLanguage: 'en',
  transcriptionLanguage: 'en',
  theme: 'system',
  whisperModelPath: null,
  whisperModelSize: null,

  setAppLanguage: (appLanguage) => set({ appLanguage }),
  setTranscriptionLanguage: (transcriptionLanguage) => set({ transcriptionLanguage }),
  setTheme: (theme) => set({ theme }),
  setWhisperModelPath: (whisperModelPath) => set({ whisperModelPath }),
  setWhisperModelSize: (whisperModelSize) => set({ whisperModelSize }),
}));
