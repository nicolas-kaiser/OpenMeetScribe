import { Platform, PermissionsAndroid } from 'react-native';

export async function requestAudioPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') return true;

  const granted = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
    {
      title: 'Microphone Permission',
      message: 'OpenMeetScribe needs microphone access to record meetings.',
      buttonPositive: 'Grant',
      buttonNegative: 'Deny',
    },
  );

  return granted === PermissionsAndroid.RESULTS.GRANTED;
}
