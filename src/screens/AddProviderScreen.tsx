import React, { useState } from 'react';
import { ScrollView, StyleSheet, Alert, View } from 'react-native';
import { Button, TextInput, Text, SegmentedButtons, Menu } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { useProviderStore } from '../stores';
import { PROVIDER_CONFIGS } from '../lib/llm/configs';
import { createProvider } from '../lib/llm/provider-factory';
import { storeApiKey } from '../lib/llm/keystore';
import type { ProviderType } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'AddProvider'>;

const PROVIDER_TYPES: ProviderType[] = ['anthropic', 'mistral', 'deepseek', 'qwen', 'gemini', 'custom'];

export function AddProviderScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const { createProvider: createProviderRecord } = useProviderStore();
  const [type, setType] = useState<ProviderType>('anthropic');
  const [name, setName] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [baseUrl, setBaseUrl] = useState('');
  const [model, setModel] = useState('');
  const [modelMenuVisible, setModelMenuVisible] = useState(false);
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [typeMenuVisible, setTypeMenuVisible] = useState(false);

  const config = PROVIDER_CONFIGS[type];
  const availableModels = config.models;

  const handleTypeChange = (newType: ProviderType) => {
    setType(newType);
    const newConfig = PROVIDER_CONFIGS[newType];
    setName(newConfig.name);
    setBaseUrl(newConfig.baseUrl);
    setModel(newConfig.defaultModel);
    setTypeMenuVisible(false);
  };

  const handleTest = async () => {
    if (!apiKey.trim()) return;
    setTesting(true);
    try {
      const provider = createProvider(
        'test',
        type,
        model || config.defaultModel,
        baseUrl || config.baseUrl,
      );
      // Store key temporarily for validation
      await storeApiKey('test', apiKey);
      const valid = await provider.validateApiKey(apiKey);
      Alert.alert(
        valid ? t('common.success') : t('common.error'),
        valid ? t('providers.connectionSuccess') : t('providers.connectionFailed'),
      );
    } catch (error) {
      Alert.alert(t('common.error'), t('providers.connectionFailed'));
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async () => {
    if (!apiKey.trim() && config.authType !== 'none') {
      Alert.alert(t('common.error'), 'API key is required');
      return;
    }

    setSaving(true);
    try {
      await createProviderRecord({
        type,
        name: name || config.name,
        baseUrl: baseUrl || config.baseUrl,
        model: model || config.defaultModel,
        authType: config.authType,
        apiKey,
        isDefault: true,
      });
      navigation.goBack();
    } catch (error) {
      Alert.alert(t('common.error'), String(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text variant="labelLarge" style={styles.label}>{t('providers.type')}</Text>
      <Menu
        visible={typeMenuVisible}
        onDismiss={() => setTypeMenuVisible(false)}
        anchor={
          <Button mode="outlined" onPress={() => setTypeMenuVisible(true)} style={styles.menuButton}>
            {PROVIDER_CONFIGS[type].name}
          </Button>
        }
      >
        {PROVIDER_TYPES.map(pt => (
          <Menu.Item
            key={pt}
            onPress={() => handleTypeChange(pt)}
            title={PROVIDER_CONFIGS[pt].name}
          />
        ))}
      </Menu>

      <TextInput
        label={t('providers.name')}
        value={name}
        onChangeText={setName}
        placeholder={config.name}
        mode="outlined"
        style={styles.input}
      />

      <TextInput
        label={t('providers.apiKey')}
        value={apiKey}
        onChangeText={setApiKey}
        secureTextEntry
        mode="outlined"
        style={styles.input}
      />

      <TextInput
        label={t('providers.baseUrl')}
        value={baseUrl}
        onChangeText={setBaseUrl}
        placeholder={config.baseUrl}
        mode="outlined"
        style={styles.input}
      />

      {availableModels.length > 0 ? (
        <>
          <Text variant="labelLarge" style={styles.label}>{t('providers.model')}</Text>
          <Menu
            visible={modelMenuVisible}
            onDismiss={() => setModelMenuVisible(false)}
            anchor={
              <Button mode="outlined" onPress={() => setModelMenuVisible(true)} style={styles.menuButton}>
                {model || config.defaultModel}
              </Button>
            }
          >
            {availableModels.map(m => (
              <Menu.Item
                key={m}
                onPress={() => { setModel(m); setModelMenuVisible(false); }}
                title={m}
              />
            ))}
          </Menu>
        </>
      ) : (
        <TextInput
          label={t('providers.model')}
          value={model}
          onChangeText={setModel}
          mode="outlined"
          style={styles.input}
        />
      )}

      <View style={styles.buttonRow}>
        <Button
          mode="outlined"
          onPress={handleTest}
          loading={testing}
          disabled={testing || !apiKey.trim()}
          style={styles.testButton}
        >
          {t('providers.testConnection')}
        </Button>
      </View>

      <Button
        mode="contained"
        onPress={handleSave}
        loading={saving}
        disabled={saving}
        style={styles.saveButton}
      >
        {t('common.save')}
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  label: {
    marginTop: 16,
    marginBottom: 8,
    color: '#666',
  },
  input: {
    marginBottom: 12,
  },
  menuButton: {
    marginBottom: 12,
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 8,
  },
  testButton: {
    flex: 1,
  },
  saveButton: {
    marginTop: 24,
    marginBottom: 32,
  },
});
