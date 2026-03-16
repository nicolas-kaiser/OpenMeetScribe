import React, { useEffect, useState } from 'react';
import { View, ScrollView, StyleSheet, Alert, Share } from 'react-native';
import { Button, Card, Text, Menu, Divider } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { useMeetingStore, useProviderStore } from '../stores';
import { createProvider } from '../lib/llm/provider-factory';
import { templatesRepo } from '../lib/db';
import { exportToPdf } from '../lib/export/pdf';
import { exportToDocx } from '../lib/export/docx';
import type { Template } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Protocol'>;

export function ProtocolScreen({ route }: Props) {
  const { t } = useTranslation();
  const { meetingId } = route.params;
  const { currentMeeting, segments, protocols, loadMeeting, addProtocol } = useMeetingStore();
  const { providers, defaultProvider, loadProviders } = useProviderStore();
  const [generating, setGenerating] = useState(false);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [templateMenuVisible, setTemplateMenuVisible] = useState(false);
  const [exportMenuVisible, setExportMenuVisible] = useState(false);

  useEffect(() => {
    loadMeeting(meetingId);
    loadProviders();
    const lang = currentMeeting?.language || 'en';
    const allTemplates = templatesRepo.getAllTemplates(lang);
    setTemplates(allTemplates);
    if (allTemplates.length > 0) {
      setSelectedTemplate(allTemplates[0]);
    }
  }, [meetingId, loadMeeting, loadProviders, currentMeeting?.language]);

  const handleGenerate = async () => {
    const provider = defaultProvider;
    if (!provider) {
      Alert.alert(t('common.error'), t('protocol.noProvider'));
      return;
    }
    if (!selectedTemplate) return;
    if (segments.length === 0) return;

    setGenerating(true);

    try {
      const transcriptionText = segments.map(s => {
        const prefix = s.speaker ? `[${s.speaker}] ` : '';
        return `${prefix}${s.text}`;
      }).join('\n');

      const llm = createProvider(
        provider.id,
        provider.type,
        provider.model,
        provider.baseUrl,
      );

      const response = await llm.sendMessage([
        { role: 'system', content: selectedTemplate.systemPrompt },
        { role: 'user', content: `Meeting Title: ${currentMeeting?.title}\nDate: ${currentMeeting?.date}\n\nTranscription:\n${transcriptionText}` },
      ]);

      addProtocol({
        meetingId,
        provider: provider.type,
        model: provider.model,
        templateId: selectedTemplate.id,
        content: response.content,
        tokensInput: response.tokensInput,
        tokensOutput: response.tokensOutput,
        costEstimate: llm.estimateCost(response.tokensInput, response.tokensOutput),
      });
    } catch (error) {
      Alert.alert(t('common.error'), String(error));
    } finally {
      setGenerating(false);
    }
  };

  const handleExportPdf = async () => {
    setExportMenuVisible(false);
    if (!protocols[0]) return;
    try {
      const path = await exportToPdf(currentMeeting?.title || 'Protocol', protocols[0].content);
      Alert.alert(t('common.success'), `PDF saved to: ${path}`);
    } catch (error) {
      Alert.alert(t('common.error'), String(error));
    }
  };

  const handleExportDocx = async () => {
    setExportMenuVisible(false);
    if (!protocols[0]) return;
    try {
      const path = await exportToDocx(currentMeeting?.title || 'Protocol', protocols[0].content);
      Alert.alert(t('common.success'), `DOCX saved to: ${path}`);
    } catch (error) {
      Alert.alert(t('common.error'), String(error));
    }
  };

  const latestProtocol = protocols[0];

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Text variant="titleMedium" style={styles.sectionTitle}>
            {t('protocol.selectTemplate')}
          </Text>
          <Menu
            visible={templateMenuVisible}
            onDismiss={() => setTemplateMenuVisible(false)}
            anchor={
              <Button mode="outlined" onPress={() => setTemplateMenuVisible(true)}>
                {selectedTemplate ? t(selectedTemplate.name) : t('protocol.selectTemplate')}
              </Button>
            }
          >
            {templates.map(tpl => (
              <Menu.Item
                key={tpl.id}
                onPress={() => {
                  setSelectedTemplate(tpl);
                  setTemplateMenuVisible(false);
                }}
                title={t(tpl.name)}
              />
            ))}
          </Menu>

          {!defaultProvider && (
            <Text variant="bodyMedium" style={styles.warning}>
              {t('protocol.noProvider')}
            </Text>
          )}

          <Button
            mode="contained"
            icon="file-document-outline"
            loading={generating}
            disabled={generating || !defaultProvider || segments.length === 0}
            onPress={handleGenerate}
            style={styles.generateButton}
          >
            {generating ? t('protocol.generating') : t('protocol.generate')}
          </Button>
        </Card.Content>
      </Card>

      {latestProtocol && (
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.protocolHeader}>
              <Text variant="titleMedium">{t('protocol.result')}</Text>
              <Menu
                visible={exportMenuVisible}
                onDismiss={() => setExportMenuVisible(false)}
                anchor={
                  <Button
                    mode="outlined"
                    compact
                    icon="export"
                    onPress={() => setExportMenuVisible(true)}
                  >
                    {t('protocol.export')}
                  </Button>
                }
              >
                <Menu.Item onPress={handleExportPdf} title={t('protocol.exportPdf')} />
                <Menu.Item onPress={handleExportDocx} title={t('protocol.exportDocx')} />
              </Menu>
            </View>

            <Divider style={styles.divider} />

            <Text variant="bodyMedium" style={styles.protocolContent}>
              {latestProtocol.content}
            </Text>

            <Divider style={styles.divider} />

            <View style={styles.metaRow}>
              <Text variant="bodySmall" style={styles.metaLabel}>
                {t('protocol.tokens')}: {latestProtocol.tokensInput} / {latestProtocol.tokensOutput}
              </Text>
              {latestProtocol.costEstimate != null && (
                <Text variant="bodySmall" style={styles.metaLabel}>
                  {t('protocol.cost')}: ${latestProtocol.costEstimate.toFixed(4)}
                </Text>
              )}
            </View>
          </Card.Content>
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  card: {
    margin: 16,
    marginBottom: 0,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  warning: {
    color: '#FF9800',
    marginTop: 12,
  },
  generateButton: {
    marginTop: 16,
  },
  protocolHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  divider: {
    marginVertical: 12,
  },
  protocolContent: {
    lineHeight: 22,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaLabel: {
    color: '#666',
  },
});
