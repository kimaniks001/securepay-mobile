import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { MiniTestProvider } from '../src/mini/MiniTestProvider';

export default function RootLayout() {
  return (
    <MiniTestProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: '#FFFCF8' },
        animation: 'fade',
      }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="mini/[screen]" />
        <Stack.Protected guard={false}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="welcome" />
          <Stack.Screen name="login" />
          <Stack.Screen name="securelink" />
          <Stack.Screen name="readiness" />
        </Stack.Protected>
      </Stack>
    </MiniTestProvider>
  );
}
