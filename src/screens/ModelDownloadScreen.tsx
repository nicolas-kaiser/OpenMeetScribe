import React, { useCallback, useEffect, useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Button, Card, Text, ProgressBar, List, Chip } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import ReactNativeBlobUtil from 'react-native-blob-util';
import type { RootStackParamList } from '../navigation/types';
import { useSettingsStore } from '../stores';
import type { WhisperModelSize } from '../stores/settingsStore';

type Props = NativeStackScreenProps<RootStackParamList, 'ModelDownload'>;

interface ModelInfo {
  size: WhisperModelSize;
  label: string;
  description: string;
  bytes: string;
  url: string;
}

const MODELS: ModelInfo[] = [
  {
    size: 'tiny',
    label: 'Tiny',
    description: 'Fastest, lowest accuracy',
    bytes: '~75 MB',
    url: 'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-tiny.bin',
  },
  {
    size: 'base',
    label: 'Base',
    description: 'Balanced speed and accuracy',
    bytes: '~142 MB',
    url: 'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin',
  },
  {
    size: 'small',
    label: 'Small',
    description: 'Slower, higher accuracy',
    bytes: '~466 MB',
    url: 'https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.bin',
  },
];

function modelDir(): string {
  return `${ReactNativeBlobUtil.fs.dirs.DocumentDir}/models`;
}

function modelPath(size: WhisperModelSize): string {
  return `${modelDir()}/ggml-${size}.bin`;
}

export function ModelDownloadScreen({ navigation }: Props) {
  const { t } = useTranslation();
  const { whisperModelPath, whisperModelSize, setWhisperModelPath, setWhisperModelSize } =
    useSettingsStore();

  const [downloadProgress, setDownloadProgress] = useState<Record<string, number>>({});
  const [downloading, setDownloading] = useState<WhisperModelSize | null>(null);
  const [existingModels, setExistingModels] = useState<Record<WhisperModelSize, boolean>>({
    tiny: false,
    base: false,
    small: false,
  });

  const checkExistingModels = useCallback(async () => {
    const results = await Promise.all(
      MODELS.map(async m => {
        const exists = await ReactNativeBlobUtil.fs.exists(modelPath(m.size));
        return [m.size, exists] as [WhisperModelSize, boolean];
      }),
    );
    setExistingModels(Object.fromEntries(results) as Record<WhisperModelSize, boolean>);
  }, []);

  useEffect(() => {
    checkExistingModels();
  }, [checkExistingModels]);

  const handleDownload = async (model: ModelInfo) => {
    setDownloading(model.size);
    setDownloadProgress(prev => ({ ...prev, [model.size]: 0 }));

    try {
      await ReactNativeBlobUtil.fs.mkdir(modelDir()).catch(() => {
        // already exists — ignore
      });

      const destPath = modelPath(model.size);

      await ReactNativeBlobUtil.config({
        path: destPath,
        overwrite: true,
      })
        .fetch('GET', model.url)
        .progress({ interval: 250 }, (received, total) => {
          if (total > 0) {
            setDownloadProgress(prev => ({
              ...prev,
              [model.size]: received / total,
            }));
          }
        });

      const exists = await ReactNativeBlobUtil.fs.exists(destPath);
      if (!exists) {
        throw new Error('File not found after download');
      }

      setExistingModels(prev => ({ ...prev, [model.size]: true }));
      setWhisperModelPath(destPath);
      setWhisperModelSize(model.size);
      Alert.alert(t('common.success'), t('modelDownload.downloadSuccess'));
    } catch {
      Alert.alert(t('common.error'), t('modelDownload.downloadError'));
    } finally {
      setDownloading(null);
      setDownloadProgress(prev => ({ ...prev, [model.size]: 0 }));
    }
  };

  const handleDelete = (model: ModelInfo) => {
    Alert.alert(
      t('common.delete'),
      t('modelDownload.deleteConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              await ReactNativeBlobUtil.fs.unlink(modelPath(model.size));
              setExistingModels(prev => ({ ...prev, [model.size]: false }));
              if (whisperModelSize === model.size) {
                setWhisperModelPath(null);
                setWhisperModelSize(null);
              }
            } catch {
              // ignore — file may already be gone
            }
          },
        },
      ],
    );
  };

  const handleSetActive = (model: ModelInfo) => {
    setWhisperModelPath(modelPath(model.size));
    setWhisperModelSize(model.size);
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <Text variant="bodyMedium" style={styles.hint}>
        {t('modelDownload.selectModel')}
      </Text>

      {MODELS.map(model => {
        const isDownloaded = existingModels[model.size];
        const isActive = whisperModelSize === model.size;
        const isDownloading = downloading === model.size;
        const progress = downloadProgress[model.size] ?? 0;

        return (
          <Card key={model.size} style={styles.card}>
            <Card.Content>
              <View style={styles.cardHeader}>
                <View>
                  <Text variant="titleMedium">{model.label}</Text>
                  <Text variant="bodySmall" style={styles.description}>
                    {model.description}
                  </Text>
                  <Text variant="labelSmall" style={styles.size}>
                    {model.bytes}
                  </Text>
                </View>
                <View style={styles.badges}>
                  {isActive && (
                    <Chip compact style={styles.activeChip}>
                      {t('modelDownload.active')}
                    </Chip>
                  )}
                  {isDownloaded && !isActive && (
                    <Chip compact style={styles.downloadedChip}>
                      {t('modelDownload.downloaded')}
                    </Chip>
                  )}
                </View>
              </View>

              {isDownloading && (
                <View style={styles.progressContainer}>
                  <ProgressBar progress={progress} style={styles.progressBar} />
                  <Text variant="labelSmall" style={styles.progressText}>
                    {Math.round(progress * 100)}%
                  </Text>
                </View>
              )}

              <View style={styles.actions}>
                {!isDownloaded && !isDownloading && (
                  <Button
                    mode="contained"
                    onPress={() => handleDownload(model)}
                    disabled={downloading !== null}
                    compact
                  >
                    {t('modelDownload.download')}
                  </Button>
                )}
                {isDownloading && (
                  <Text variant="labelSmall" style={styles.downloadingText}>
                    {t('modelDownload.downloading')}
                  </Text>
                )}
                {isDownloaded && !isActive && (
                  <>
                    <Button
                      mode="contained"
                      onPress={() => handleSetActive(model)}
                      compact
                      style={styles.actionButton}
                    >
                      {t('modelDownload.setActive')}
                    </Button>
                    <Button
                      mode="outlined"
                      onPress={() => handleDelete(model)}
                      compact
                      style={styles.actionButton}
                    >
                      {t('modelDownload.delete')}
                    </Button>
                  </>
                )}
                {isActive && (
                  <Button
                    mode="outlined"
                    onPress={() => handleDelete(model)}
                    compact
                  >
                    {t('modelDownload.delete')}
                  </Button>
                )}
              </View>
            </Card.Content>
          </Card>
        );
      })}

      {whisperModelPath && (
        <List.Item
          title={t('settings.whisperModel')}
          description={whisperModelSize ?? ''}
          left={props => <List.Icon {...props} icon="check-circle" />}
          style={styles.activeModel}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  hint: {
    marginBottom: 16,
    color: '#666',
  },
  card: {
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  description: {
    color: '#666',
    marginTop: 2,
  },
  size: {
    color: '#999',
    marginTop: 2,
  },
  badges: {
    alignItems: 'flex-end',
    gap: 4,
  },
  activeChip: {
    backgroundColor: '#6200EE',
  },
  downloadedChip: {
    backgroundColor: '#4CAF50',
  },
  progressContainer: {
    marginVertical: 8,
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
  },
  progressText: {
    textAlign: 'right',
    marginTop: 4,
    color: '#666',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    marginTop: 4,
  },
  actionButton: {
    flex: 1,
  },
  downloadingText: {
    color: '#6200EE',
    alignSelf: 'center',
  },
  activeModel: {
    marginTop: 8,
    backgroundColor: '#fff',
    borderRadius: 8,
  },
});
