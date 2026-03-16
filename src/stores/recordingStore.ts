import { create } from 'zustand';

export type RecordingState = 'idle' | 'recording' | 'paused' | 'stopped';

interface RecordingStore {
  state: RecordingState;
  meetingId: string | null;
  durationMs: number;
  amplitude: number;

  startRecording: (meetingId: string) => void;
  pauseRecording: () => void;
  resumeRecording: () => void;
  stopRecording: () => void;
  updateDuration: (ms: number) => void;
  updateAmplitude: (amp: number) => void;
  reset: () => void;
}

export const useRecordingStore = create<RecordingStore>((set) => ({
  state: 'idle',
  meetingId: null,
  durationMs: 0,
  amplitude: 0,

  startRecording: (meetingId) =>
    set({ state: 'recording', meetingId, durationMs: 0, amplitude: 0 }),

  pauseRecording: () => set({ state: 'paused' }),

  resumeRecording: () => set({ state: 'recording' }),

  stopRecording: () => set({ state: 'stopped' }),

  updateDuration: (ms) => set({ durationMs: ms }),

  updateAmplitude: (amp) => set({ amplitude: amp }),

  reset: () =>
    set({ state: 'idle', meetingId: null, durationMs: 0, amplitude: 0 }),
}));
