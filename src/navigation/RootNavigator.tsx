import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { IconButton } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import type { RootStackParamList } from './types';
import {
  HomeScreen,
  RecordingScreen,
  MeetingDetailScreen,
  TranscriptionScreen,
  ProtocolScreen,
  SettingsScreen,
  ProvidersScreen,
  AddProviderScreen,
  ModelDownloadScreen,
} from '../screens';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const { t } = useTranslation();

  return (
    <Stack.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerStyle: { backgroundColor: '#6200EE' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={({ navigation }) => ({
          title: t('home.title'),
          headerRight: () => (
            <IconButton
              icon="cog"
              iconColor="#fff"
              onPress={() => navigation.navigate('Settings')}
            />
          ),
        })}
      />
      <Stack.Screen
        name="Recording"
        component={RecordingScreen}
        options={{ title: t('recording.title') }}
      />
      <Stack.Screen
        name="MeetingDetail"
        component={MeetingDetailScreen}
        options={{ title: t('meeting.title') }}
      />
      <Stack.Screen
        name="Transcription"
        component={TranscriptionScreen}
        options={{ title: t('transcription.title') }}
      />
      <Stack.Screen
        name="Protocol"
        component={ProtocolScreen}
        options={{ title: t('protocol.title') }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: t('settings.title') }}
      />
      <Stack.Screen
        name="Providers"
        component={ProvidersScreen}
        options={{ title: t('providers.title') }}
      />
      <Stack.Screen
        name="AddProvider"
        component={AddProviderScreen}
        options={{ title: t('providers.add') }}
      />
      <Stack.Screen
        name="ModelDownload"
        component={ModelDownloadScreen}
        options={{ title: t('modelDownload.title') }}
      />
    </Stack.Navigator>
  );
}
