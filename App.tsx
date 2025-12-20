import React from 'react';
import { SafeAreaView, StatusBar } from 'react-native';
import RootNavigator from './src/navigation/RootNavigator';
import { ProgressProvider } from './src/store/progressStore';
import THEME from './src/theme';

export default function App() {
  return (
    <ProgressProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: THEME.colors.background }}>
        <StatusBar barStyle="dark-content" />
        <RootNavigator />
      </SafeAreaView>
    </ProgressProvider>
  );
}
