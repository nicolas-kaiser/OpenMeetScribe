import { NativeModules } from 'react-native';

export interface WhisperSegment {
  start: number;
  end: number;
  text: string;
}

export interface WhisperResult {
  text: string;
  segments: WhisperSegment[];
  language: string;
}

const { WhisperModule } = NativeModules;

/**
 * Wrapper around the native whisper.cpp JNI bridge module.
 * The native side returns { json: string } from transcribe(); we parse it here.
 * Implementation lives in android/app/src/main/cpp/.
 */
export const Whisper = {
  loadModel: async (modelPath: string): Promise<boolean> => {
    if (!WhisperModule) {
      throw new Error('WhisperModule native module is not available.');
    }
    return WhisperModule.loadModel(modelPath) as Promise<boolean>;
  },

  isModelLoaded: async (): Promise<boolean> => {
    if (!WhisperModule) return false;
    return WhisperModule.isModelLoaded() as Promise<boolean>;
  },

  transcribe: async (audioPath: string, language: string): Promise<WhisperResult> => {
    if (!WhisperModule) {
      throw new Error('WhisperModule native module is not available.');
    }
    const result = (await WhisperModule.transcribe(audioPath, language)) as { json: string };
    const parsed = JSON.parse(result.json) as {
      segments?: WhisperSegment[];
      language?: string;
      error?: string;
    };

    if (parsed.error) {
      throw new Error(parsed.error);
    }

    const segments = parsed.segments ?? [];
    const fullText = segments.map(s => s.text).join(' ').trim();

    return {
      text: fullText,
      segments,
      language: parsed.language ?? language,
    };
  },

  releaseModel: async (): Promise<void> => {
    if (!WhisperModule) return;
    return WhisperModule.releaseModel() as Promise<void>;
  },
};
