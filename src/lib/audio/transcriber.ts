import { Whisper } from '../../native/whisper';
import type { WhisperResult } from '../../native/whisper';

export async function isWhisperReady(): Promise<boolean> {
  return Whisper.isModelLoaded();
}

export async function loadWhisperModel(modelPath: string): Promise<boolean> {
  return Whisper.loadModel(modelPath);
}

export async function transcribeAudio(
  audioPath: string,
  language: string,
): Promise<{
  segments: Array<{
    startMs: number;
    endMs: number;
    text: string;
  }>;
}> {
  const result: WhisperResult = await Whisper.transcribe(audioPath, language);

  const segments = result.segments.map(seg => ({
    startMs: Math.round(seg.start * 1000),
    endMs: Math.round(seg.end * 1000),
    text: seg.text.trim(),
  }));

  return { segments };
}

export async function releaseWhisperModel(): Promise<void> {
  return Whisper.releaseModel();
}
