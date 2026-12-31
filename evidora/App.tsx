import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { ResponsiveContainer } from './src/components/ResponsiveContainer';
import { AuthProvider } from './src/context/AuthContext';
import { AppProvider } from './src/context/AppContext';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <ResponsiveContainer>
          <AuthProvider>
            <AppProvider>
              <StatusBar style="light" />
              <RootNavigator />
            </AppProvider>
          </AuthProvider>
        </ResponsiveContainer>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}
