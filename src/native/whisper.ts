import { NativeModules } from 'react-native';

interface WhisperNativeModule {
  loadModel(modelPath: string): Promise<boolean>;
  isModelLoaded(): Promise<boolean>;
  transcribe(audioPath: string, language: string): Promise<WhisperResult>;
  releaseModel(): Promise<void>;
}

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
 * The actual native implementation lives in android/app/src/main/cpp/.
 */
export const Whisper: WhisperNativeModule = {
  loadModel: async (modelPath: string): Promise<boolean> => {
    if (!WhisperModule) {
      throw new Error('WhisperModule native module is not available. Please build the app with the whisper.cpp native module.');
    }
    return WhisperModule.loadModel(modelPath);
  },

  isModelLoaded: async (): Promise<boolean> => {
    if (!WhisperModule) return false;
    return WhisperModule.isModelLoaded();
  },

  transcribe: async (audioPath: string, language: string): Promise<WhisperResult> => {
    if (!WhisperModule) {
      throw new Error('WhisperModule native module is not available.');
    }
    return WhisperModule.transcribe(audioPath, language);
  },

  releaseModel: async (): Promise<void> => {
    if (!WhisperModule) return;
    return WhisperModule.releaseModel();
  },
};
