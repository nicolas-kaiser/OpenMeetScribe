import React, { useEffect } from 'react';
import { View, ScrollView, StyleSheet, Alert } from 'react-native';
import { Button, Card, Text, Divider } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { useMeetingStore } from '../stores';
import { StatusChip } from '../components';

type Props = NativeStackScreenProps<RootStackParamList, 'MeetingDetail'>;

export function MeetingDetailScreen({ route, navigation }: Props) {
  const { t } = useTranslation();
  const { meetingId } = route.params;
  const { currentMeeting, segments, protocols, loadMeeting, deleteMeeting } = useMeetingStore();

  useEffect(() => {
    loadMeeting(meetingId);
  }, [meetingId, loadMeeting]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadMeeting(meetingId);
    });
    return unsubscribe;
  }, [navigation, meetingId, loadMeeting]);

  const formatDuration = (seconds: number | null): string => {
    if (!seconds) return '--:--';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleDelete = () => {
    Alert.alert(
      t('meeting.delete'),
      t('meeting.deleteConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: () => {
            deleteMeeting(meetingId);
            navigation.goBack();
          },
        },
      ],
    );
  };

  if (!currentMeeting) return null;

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.infoCard}>
        <Card.Content>
          <View style={styles.headerRow}>
            <Text variant="headlineSmall">{currentMeeting.title}</Text>
            <StatusChip status={currentMeeting.status} />
          </View>

          <Divider style={styles.divider} />

          <View style={styles.metaRow}>
            <Text variant="bodyMedium" style={styles.metaLabel}>{t('meeting.date')}</Text>
            <Text variant="bodyMedium">
              {new Date(currentMeeting.date).toLocaleDateString()}
            </Text>
          </View>
          <View style={styles.metaRow}>
            <Text variant="bodyMedium" style={styles.metaLabel}>{t('meeting.duration')}</Text>
            <Text variant="bodyMedium">{formatDuration(currentMeeting.durationSeconds)}</Text>
          </View>
          {currentMeeting.language && (
            <View style={styles.metaRow}>
              <Text variant="bodyMedium" style={styles.metaLabel}>{t('meeting.language')}</Text>
              <Text variant="bodyMedium">{t(`languages.${currentMeeting.language}`)}</Text>
            </View>
          )}
          {currentMeeting.notes && (
            <View style={styles.notesSection}>
              <Text variant="bodyMedium" style={styles.metaLabel}>{t('meeting.notes')}</Text>
              <Text variant="bodyMedium">{currentMeeting.notes}</Text>
            </View>
          )}
        </Card.Content>
      </Card>

      <View style={styles.actions}>
        {currentMeeting.status === 'recorded' && (
          <Button
            mode="contained"
            icon="text-recognition"
            onPress={() => navigation.navigate('Transcription', { meetingId })}
            style={styles.actionButton}
          >
            {t('transcription.start')}
          </Button>
        )}

        {(currentMeeting.status === 'transcribed' || currentMeeting.status === 'protocoled') && (
          <>
            <Button
              mode="outlined"
              icon="text-recognition"
              onPress={() => navigation.navigate('Transcription', { meetingId })}
              style={styles.actionButton}
            >
              {t('transcription.title')} ({segments.length})
            </Button>
            <Button
              mode="contained"
              icon="file-document-outline"
              onPress={() => navigation.navigate('Protocol', { meetingId })}
              style={styles.actionButton}
            >
              {protocols.length > 0 ? t('protocol.title') : t('protocol.generate')}
            </Button>
          </>
        )}

        <Button
          mode="outlined"
          icon="delete"
          textColor="#F44336"
          onPress={handleDelete}
          style={styles.deleteButton}
        >
          {t('meeting.delete')}
        </Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  infoCard: {
    margin: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  divider: {
    marginVertical: 12,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  metaLabel: {
    color: '#666',
  },
  notesSection: {
    marginTop: 8,
  },
  actions: {
    padding: 16,
    gap: 12,
  },
  actionButton: {
    // no extra styles needed
  },
  deleteButton: {
    marginTop: 16,
    borderColor: '#F44336',
  },
});
