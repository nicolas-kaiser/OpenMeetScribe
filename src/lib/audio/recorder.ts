import LiveAudioStream from 'react-native-live-audio-stream';
import ReactNativeBlobUtil from 'react-native-blob-util';
import { DeviceEventEmitter, type EmitterSubscription } from 'react-native';

const SAMPLE_RATE = 16000;
const CHANNELS = 1;
const BITS_PER_SAMPLE = 16;

let audioFilePath: string | null = null;
let totalBytesWritten = 0;
let dataSubscription: EmitterSubscription | null = null;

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

export async function startCapture(meetingId: string): Promise<string> {
  totalBytesWritten = 0;
  const dir = ReactNativeBlobUtil.fs.dirs.DocumentDir;
  const recordingsDir = `${dir}/recordings`;
  audioFilePath = `${recordingsDir}/${meetingId}.pcm`;

  const exists = await ReactNativeBlobUtil.fs.isDir(recordingsDir);
  if (!exists) {
    await ReactNativeBlobUtil.fs.mkdir(recordingsDir);
  }

  // Create empty file so appendFile works from the start
  await ReactNativeBlobUtil.fs.writeFile(audioFilePath, '', 'utf8');

  // bypass LiveAudioStream.on() which uses a broken NativeEventEmitter on
  // New Architecture / Bridgeless — subscribe via DeviceEventEmitter directly,
  // matching RCTDeviceEventEmitter.emit("data", ...) on the Android native side.
  dataSubscription?.remove();
  dataSubscription = DeviceEventEmitter.addListener('data', (chunk: string) => {
    // Each chunk is a standalone valid base64 string — append raw bytes individually
    // to avoid invalid base64 from concatenating padded strings.
    const byteCount = Math.floor((chunk.replace(/=+$/, '').length * 3) / 4);
    totalBytesWritten += byteCount;
    ReactNativeBlobUtil.fs.appendFile(audioFilePath!, chunk, 'base64').catch(() => {});
  });

  LiveAudioStream.start();

  return audioFilePath;
}

export function stopCapture(): void {
  LiveAudioStream.stop();
  dataSubscription?.remove();
  dataSubscription = null;
}

export async function saveRecording(): Promise<string | null> {
  if (!audioFilePath || totalBytesWritten === 0) return null;
  const savedPath = audioFilePath;
  audioFilePath = null;
  totalBytesWritten = 0;
  return savedPath;
}

export function getRecordingDuration(): number {
  const totalSamples = totalBytesWritten / (BITS_PER_SAMPLE / 8);
  return (totalSamples / SAMPLE_RATE) * 1000; // ms
}
