import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { List, Divider, SegmentedButtons } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/types';
import { useSettingsStore } from '../stores';
import type { SupportedLanguage } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

export function SettingsScreen({ navigation }: Props) {
  const { t, i18n } = useTranslation();
  const { appLanguage, transcriptionLanguage, theme, whisperModelSize, setAppLanguage, setTranscriptionLanguage, setTheme } = useSettingsStore();

  const handleAppLanguageChange = (lang: string) => {
    setAppLanguage(lang as SupportedLanguage);
    i18n.changeLanguage(lang);
  };

  return (
    <ScrollView style={styles.container}>
      <List.Section>
        <List.Subheader>{t('settings.general')}</List.Subheader>

        <List.Item
          title={t('settings.appLanguage')}
          description={
            <SegmentedButtons
              value={appLanguage}
              onValueChange={handleAppLanguageChange}
              buttons={[
                { value: 'en', label: t('languages.en') },
                { value: 'fr', label: t('languages.fr') },
                { value: 'de', label: t('languages.de') },
              ]}
              style={styles.segmented}
            />
          }
        />

        <Divider />

        <List.Item
          title={t('settings.transcriptionLanguage')}
          description={
            <SegmentedButtons
              value={transcriptionLanguage}
              onValueChange={v => setTranscriptionLanguage(v as SupportedLanguage)}
              buttons={[
                { value: 'en', label: t('languages.en') },
                { value: 'fr', label: t('languages.fr') },
                { value: 'de', label: t('languages.de') },
              ]}
              style={styles.segmented}
            />
          }
        />

        <Divider />

        <List.Item
          title={t('settings.theme')}
          description={
            <SegmentedButtons
              value={theme}
              onValueChange={v => setTheme(v as 'light' | 'dark' | 'system')}
              buttons={[
                { value: 'light', label: t('settings.themeLight') },
                { value: 'dark', label: t('settings.themeDark') },
                { value: 'system', label: t('settings.themeSystem') },
              ]}
              style={styles.segmented}
            />
          }
        />
      </List.Section>

      <Divider />

      <List.Section>
        <List.Subheader>{t('settings.whisperModel')}</List.Subheader>
        <List.Item
          title={t('settings.whisperModel')}
          description={
            whisperModelSize
              ? `${whisperModelSize} — ${t('settings.modelDownloaded')}`
              : t('settings.modelNotDownloaded')
          }
          left={props => <List.Icon {...props} icon="microphone" />}
          onPress={() => navigation.navigate('ModelDownload')}
          right={props => <List.Icon {...props} icon="chevron-right" />}
        />
      </List.Section>

      <Divider />

      <List.Section>
        <List.Subheader>{t('providers.title')}</List.Subheader>
        <List.Item
          title={t('providers.title')}
          description={t('providers.noProvidersHint')}
          left={props => <List.Icon {...props} icon="cloud" />}
          onPress={() => navigation.navigate('Providers')}
          right={props => <List.Icon {...props} icon="chevron-right" />}
        />
      </List.Section>

      <Divider />

      <List.Section>
        <List.Subheader>{t('settings.about')}</List.Subheader>
        <List.Item
          title={t('settings.version')}
          description="0.1.0"
          left={props => <List.Icon {...props} icon="information" />}
        />
        <List.Item
          title={t('settings.license')}
          description="AGPL-3.0"
          left={props => <List.Icon {...props} icon="license" />}
        />
        <List.Item
          title={t('settings.privacy')}
          description={t('settings.privacyDescription')}
          left={props => <List.Icon {...props} icon="shield-lock" />}
        />
      </List.Section>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  segmented: {
    marginTop: 8,
  },
});
