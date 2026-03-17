import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Button, Text, TextInput, SegmentedButtons } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { useMeetingStore, useRecordingStore, useSettingsStore } from '../stores';
import { initAudioStream, startCapture, stopCapture, saveRecording, getRecordingDuration } from '../lib/audio/recorder';
import { requestAudioPermission } from '../lib/permissions';
import type { SupportedLanguage } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Recording'>;

export function RecordingScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  const [language, setLanguage] = useState<SupportedLanguage>(useSettingsStore.getState().transcriptionLanguage);
  const { state, durationMs, startRecording, stopRecording: stopRecordingState, updateDuration, reset } = useRecordingStore();
  const { createMeeting, updateMeeting } = useMeetingStore();
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    initAudioStream();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      reset();
    };
  }, [reset]);

  const formatTime = (ms: number): string => {
    const totalSeconds = Math.floor(ms / 1000);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStart = async () => {
    const hasPermission = await requestAudioPermission();
    if (!hasPermission) {
      Alert.alert(t('common.error'), t('recording.permissionDenied'));
      return;
    }

    const meetingTitle = title.trim() || `Meeting ${new Date().toLocaleString()}`;
    const meeting = createMeeting(meetingTitle, new Date().toISOString(), language);
    const audioPath = await startCapture(meeting.id);
    updateMeeting(meeting.id, { audioPath });
    startRecording(meeting.id);

    timerRef.current = setInterval(() => {
      updateDuration(getRecordingDuration());
    }, 500);
  };

  const handleStop = async () => {
    if (timerRef.current) clearInterval(timerRef.current);

    // Capture meetingId synchronously BEFORE any awaits or state resets
    // to avoid the cleanup effect nulling it out during async execution.
    const meetingId = useRecordingStore.getState().meetingId;

    stopCapture();
    stopRecordingState();

    const audioPath = await saveRecording();

    if (meetingId) {
      const durationSec = Math.floor(useRecordingStore.getState().durationMs / 1000);
      updateMeeting(meetingId, {
        durationSeconds: durationSec,
        ...(audioPath ? { audioPath } : {}),
      });
      reset();
      navigation.replace('MeetingDetail', { meetingId });
    }
  };

  return (
    <View style={styles.container}>
      {state === 'idle' && (
        <>
          <TextInput
            label={t('recording.meetingTitle')}
            placeholder={t('recording.meetingTitlePlaceholder')}
            value={title}
            onChangeText={setTitle}
            style={styles.input}
            mode="outlined"
          />

          <Text variant="labelLarge" style={styles.label}>
            {t('recording.selectLanguage')}
          </Text>
          <SegmentedButtons
            value={language}
            onValueChange={v => setLanguage(v as SupportedLanguage)}
            buttons={[
              { value: 'en', label: t('languages.en') },
              { value: 'fr', label: t('languages.fr') },
              { value: 'de', label: t('languages.de') },
            ]}
            style={styles.segmented}
          />

          <Button
            mode="contained"
            icon="microphone"
            onPress={handleStart}
            style={styles.recordButton}
            contentStyle={styles.recordButtonContent}
          >
            {t('recording.start')}
          </Button>
        </>
      )}

      {(state === 'recording' || state === 'paused') && (
        <View style={styles.recordingView}>
          <View style={styles.timerContainer}>
            <View style={[styles.recordDot, state === 'paused' && styles.recordDotPaused]} />
            <Text variant="displayLarge" style={styles.timer}>
              {formatTime(durationMs)}
            </Text>
          </View>

          <Text variant="titleMedium" style={styles.recordingTitle}>
            {title || t('recording.title')}
          </Text>

          <Button
            mode="contained"
            icon="stop"
            onPress={handleStop}
            style={styles.stopButton}
            contentStyle={styles.recordButtonContent}
            buttonColor="#F44336"
          >
            {t('recording.stop')}
          </Button>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: '#f5f5f5',
  },
  input: {
    marginBottom: 16,
  },
  label: {
    marginBottom: 8,
    color: '#666',
  },
  segmented: {
    marginBottom: 32,
  },
  recordButton: {
    marginTop: 16,
  },
  recordButtonContent: {
    paddingVertical: 8,
  },
  recordingView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  recordDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#F44336',
    marginRight: 12,
  },
  recordDotPaused: {
    backgroundColor: '#FF9800',
  },
  timer: {
    fontVariant: ['tabular-nums'],
  },
  recordingTitle: {
    marginBottom: 48,
    color: '#666',
  },
  stopButton: {
    minWidth: 200,
  },
});
