import React, { useEffect, useState } from 'react';
import { View, FlatList, StyleSheet, Alert } from 'react-native';
import { Button, Card, Text, TextInput, IconButton } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { useMeetingStore, useSettingsStore } from '../stores';
import { EmptyState } from '../components';
import { transcribeAudio, isWhisperReady, loadWhisperModel } from '../lib/audio/transcriber';
import type { Segment } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Transcription'>;

export function TranscriptionScreen({ route }: Props) {
  const { t } = useTranslation();
  const { meetingId } = route.params;
  const { currentMeeting, segments, loadMeeting, insertSegments, updateSegmentText, updateMeeting } = useMeetingStore();
  const { whisperModelPath } = useSettingsStore();
  const [transcribing, setTranscribing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  useEffect(() => {
    loadMeeting(meetingId);
  }, [meetingId, loadMeeting]);

  const formatTimestamp = (ms: number): string => {
    const totalSeconds = Math.floor(ms / 1000);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleTranscribe = async () => {
    if (!currentMeeting?.audioPath) {
      Alert.alert(t('common.error'), t('transcription.noAudioFile'));
      return;
    }

    // Auto-load the model if a path is stored but the model isn't loaded yet
    let ready = await isWhisperReady();
    if (!ready && whisperModelPath) {
      try {
        await loadWhisperModel(whisperModelPath);
        ready = await isWhisperReady();
      } catch {
        // fall through to the error below
      }
    }

    if (!ready) {
      Alert.alert(t('common.error'), t('transcription.modelNotLoaded'));
      return;
    }

    setTranscribing(true);
    updateMeeting(meetingId, { status: 'transcribing' });

    try {
      const result = await transcribeAudio(
        currentMeeting.audioPath,
        currentMeeting.language || 'en',
      );
      insertSegments(meetingId, result.segments);
      updateMeeting(meetingId, { status: 'transcribed' });
    } catch (error) {
      Alert.alert(t('common.error'), String(error));
      updateMeeting(meetingId, { status: 'recorded' });
    } finally {
      setTranscribing(false);
    }
  };

  const handleSaveEdit = (id: string) => {
    updateSegmentText(id, editText);
    setEditingId(null);
  };

  const renderSegment = ({ item }: { item: Segment }) => (
    <Card style={styles.segmentCard}>
      <Card.Content>
        <View style={styles.segmentHeader}>
          <Text variant="labelSmall" style={styles.timestamp}>
            {formatTimestamp(item.startMs)} - {formatTimestamp(item.endMs)}
          </Text>
          {item.speaker && (
            <Text variant="labelSmall" style={styles.speaker}>
              {item.speaker}
            </Text>
          )}
          <IconButton
            icon="pencil"
            size={16}
            onPress={() => {
              setEditingId(item.id);
              setEditText(item.text);
            }}
          />
        </View>

        {editingId === item.id ? (
          <View>
            <TextInput
              value={editText}
              onChangeText={setEditText}
              multiline
              mode="outlined"
              style={styles.editInput}
            />
            <View style={styles.editActions}>
              <Button compact onPress={() => setEditingId(null)}>{t('common.cancel')}</Button>
              <Button compact mode="contained" onPress={() => handleSaveEdit(item.id)}>
                {t('common.save')}
              </Button>
            </View>
          </View>
        ) : (
          <Text variant="bodyMedium">{item.text}</Text>
        )}
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      {segments.length === 0 ? (
        <View style={styles.emptyContainer}>
          <EmptyState
            icon="text"
            title={t('transcription.noSegments')}
          />
          <Button
            mode="contained"
            icon="text-recognition"
            loading={transcribing}
            disabled={transcribing}
            onPress={handleTranscribe}
            style={styles.transcribeButton}
          >
            {transcribing ? t('transcription.inProgress') : t('transcription.start')}
          </Button>
        </View>
      ) : (
        <FlatList
          data={segments}
          renderItem={renderSegment}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <Button
              mode="outlined"
              icon="refresh"
              onPress={handleTranscribe}
              loading={transcribing}
              disabled={transcribing}
              style={styles.retranscribeButton}
            >
              {t('transcription.retranscribe')}
            </Button>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  transcribeButton: {
    marginTop: 16,
    marginHorizontal: 24,
  },
  retranscribeButton: {
    marginBottom: 12,
  },
  list: {
    padding: 16,
  },
  segmentCard: {
    marginBottom: 8,
  },
  segmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  timestamp: {
    color: '#2196F3',
    marginRight: 8,
  },
  speaker: {
    color: '#4CAF50',
    flex: 1,
  },
  editInput: {
    marginBottom: 8,
  },
  editActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
});
