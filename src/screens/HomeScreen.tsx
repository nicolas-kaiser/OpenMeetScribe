import React, { useCallback, useEffect, useState } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import { FAB, Searchbar, Card, Text } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { useMeetingStore } from '../stores';
import { StatusChip, EmptyState } from '../components';
import type { Meeting } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const { meetings, loadMeetings } = useMeetingStore();
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadMeetings();
  }, [loadMeetings]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadMeetings();
    });
    return unsubscribe;
  }, [navigation, loadMeetings]);

  const filteredMeetings = meetings.filter(m =>
    m.title.toLowerCase().includes(search.toLowerCase()),
  );

  const formatDuration = (seconds: number | null): string => {
    if (!seconds) return '--:--';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const renderMeeting = useCallback(({ item }: { item: Meeting }) => (
    <Card
      style={styles.card}
      onPress={() => navigation.navigate('MeetingDetail', { meetingId: item.id })}
    >
      <Card.Content>
        <View style={styles.cardHeader}>
          <Text variant="titleMedium" style={styles.cardTitle}>{item.title}</Text>
          <StatusChip status={item.status} />
        </View>
        <View style={styles.cardMeta}>
          <Text variant="bodySmall" style={styles.metaText}>
            {new Date(item.date).toLocaleDateString()}
          </Text>
          <Text variant="bodySmall" style={styles.metaText}>
            {formatDuration(item.durationSeconds)}
          </Text>
        </View>
      </Card.Content>
    </Card>
  ), [navigation]);

  return (
    <View style={styles.container}>
      {meetings.length > 0 && (
        <Searchbar
          placeholder={t('home.search')}
          onChangeText={setSearch}
          value={search}
          style={styles.searchbar}
        />
      )}

      {filteredMeetings.length === 0 ? (
        <EmptyState
          icon="microphone-off"
          title={t('home.noMeetings')}
          description={t('home.noMeetingsHint')}
        />
      ) : (
        <FlatList
          data={filteredMeetings}
          renderItem={renderMeeting}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
        />
      )}

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => navigation.navigate('Recording')}
        label={t('home.newMeeting')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchbar: {
    margin: 16,
    marginBottom: 8,
  },
  list: {
    padding: 16,
    paddingTop: 8,
  },
  card: {
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    flex: 1,
    marginRight: 8,
  },
  cardMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  metaText: {
    color: '#666',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
});
