import LiveAudioStream from 'react-native-live-audio-stream';
import ReactNativeBlobUtil from 'react-native-blob-util';

const SAMPLE_RATE = 16000;
const CHANNELS = 1;
const BITS_PER_SAMPLE = 16;

let audioFilePath: string | null = null;
let pcmChunks: string[] = [];

export function initAudioStream(): void {
  const dir = ReactNativeBlobUtil.fs.dirs.DocumentDir;
  LiveAudioStream.init({
    sampleRate: SAMPLE_RATE,
    channels: CHANNELS,
    bitsPerSample: BITS_PER_SAMPLE,
    audioSource: 6, // VOICE_RECOGNITION
    wavFile: `${dir}/recordings/temp.wav`,
  });
}

export function startCapture(meetingId: string): string {
  pcmChunks = [];
  const dir = ReactNativeBlobUtil.fs.dirs.DocumentDir;
  audioFilePath = `${dir}/recordings/${meetingId}.pcm`;

  LiveAudioStream.start();

  LiveAudioStream.on('data', (data: string) => {
    pcmChunks.push(data);
  });

  return audioFilePath;
}

export function stopCapture(): void {
  LiveAudioStream.stop();
}

export async function saveRecording(): Promise<string | null> {
  if (!audioFilePath || pcmChunks.length === 0) return null;

  const dir = audioFilePath.substring(0, audioFilePath.lastIndexOf('/'));
  const exists = await ReactNativeBlobUtil.fs.isDir(dir);
  if (!exists) {
    await ReactNativeBlobUtil.fs.mkdir(dir);
  }

  // Concatenate all base64 PCM chunks
  const combined = pcmChunks.join('');
  await ReactNativeBlobUtil.fs.writeFile(audioFilePath, combined, 'base64');

  const savedPath = audioFilePath;
  pcmChunks = [];
  audioFilePath = null;

  return savedPath;
}

export function getRecordingDuration(): number {
  // Each chunk: base64 encoded 16-bit mono PCM at 16kHz
  const totalBase64Chars = pcmChunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const totalBytes = (totalBase64Chars * 3) / 4;
  const totalSamples = totalBytes / (BITS_PER_SAMPLE / 8);
  return (totalSamples / SAMPLE_RATE) * 1000; // ms
}
