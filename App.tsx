import React, { useEffect } from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { PaperProvider, MD3DarkTheme, MD3LightTheme } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from './src/navigation';
import { useSettingsStore } from './src/stores';
import { getDatabase } from './src/lib/db/database';
import { seedBuiltinTemplates } from './src/lib/templates/seed';
import './src/lib/i18n';

function App() {
  const colorScheme = useColorScheme();
  const { theme: themeSetting } = useSettingsStore();

  const isDark =
    themeSetting === 'dark' || (themeSetting === 'system' && colorScheme === 'dark');

  const theme = isDark ? MD3DarkTheme : MD3LightTheme;

  useEffect(() => {
    // Initialize database and seed templates on startup
    getDatabase();
    seedBuiltinTemplates();
  }, []);

  return (
    <SafeAreaProvider>
      <PaperProvider theme={theme}>
        <NavigationContainer>
          <StatusBar
            barStyle={isDark ? 'light-content' : 'dark-content'}
            backgroundColor={isDark ? '#121212' : '#6200EE'}
          />
          <RootNavigator />
        </NavigationContainer>
      </PaperProvider>
    </SafeAreaProvider>
  );
}

export default App;
