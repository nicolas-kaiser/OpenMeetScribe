import React, { useEffect } from 'react';
import { View, FlatList, StyleSheet, Alert } from 'react-native';
import { FAB, Card, Text, Chip, IconButton } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { useProviderStore } from '../stores';
import { EmptyState } from '../components';
import type { ProviderRecord } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Providers'>;

export function ProvidersScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const { providers, loadProviders, deleteProvider, setDefaultProvider } = useProviderStore();

  useEffect(() => {
    loadProviders();
  }, [loadProviders]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadProviders();
    });
    return unsubscribe;
  }, [navigation, loadProviders]);

  const handleDelete = (provider: ProviderRecord) => {
    Alert.alert(
      t('providers.delete'),
      t('providers.deleteConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: () => deleteProvider(provider.id),
        },
      ],
    );
  };

  const renderProvider = ({ item }: { item: ProviderRecord }) => (
    <Card style={styles.card}>
      <Card.Content>
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleRow}>
            <Text variant="titleMedium">{item.name}</Text>
            {item.isDefault && (
              <Chip compact style={styles.defaultChip}>{t('providers.default')}</Chip>
            )}
          </View>
          <IconButton icon="delete" size={20} onPress={() => handleDelete(item)} />
        </View>
        <Text variant="bodySmall" style={styles.meta}>{item.type} / {item.model}</Text>
        {!item.isDefault && (
          <View style={styles.actions}>
            <Chip
              compact
              onPress={() => setDefaultProvider(item.id)}
              icon="star"
            >
              {t('providers.setDefault')}
            </Chip>
          </View>
        )}
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      {providers.length === 0 ? (
        <EmptyState
          icon="cloud-off-outline"
          title={t('providers.noProviders')}
          description={t('providers.noProvidersHint')}
        />
      ) : (
        <FlatList
          data={providers}
          renderItem={renderProvider}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
        />
      )}

      <FAB
        icon="plus"
        style={styles.fab}
        onPress={() => navigation.navigate('AddProvider')}
        label={t('providers.add')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  list: {
    padding: 16,
  },
  card: {
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  defaultChip: {
    backgroundColor: '#4CAF5020',
  },
  meta: {
    color: '#666',
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    marginTop: 8,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
});
