import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueueProvider } from '../src/context/QueueContext';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueueProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="station/[id]"
            options={{
              presentation: 'card',
              headerShown: false,
              animation: 'slide_from_right',
            }}
          />
        </Stack>
      </QueueProvider>
    </SafeAreaProvider>
  );
}
