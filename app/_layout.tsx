import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as ExpoSplashScreen from 'expo-splash-screen';
import 'react-native-reanimated';
import React, { useEffect, useState } from 'react';

import { useColorScheme } from '@/hooks/use-color-scheme';
import ProSplash from './splash-pro';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ErrorBoundary } from '@/components/ErrorBoundary';



export default function RootLayout() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const [showSplash, setShowSplash] = useState(true);
  const [target, setTarget] = useState<'unknown' | 'auth' | 'tabs' | 'onboarding'>('unknown');

  useEffect(() => {
    ExpoSplashScreen.hideAsync().catch(() => {});
  }, []);

  // Show custom splash until it calls onComplete (with a safety timeout)
  useEffect(() => {
    if (!showSplash) return;
    const safety = setTimeout(() => setShowSplash(false), 9000);
    return () => clearTimeout(safety);
  }, [showSplash]);

  // Decide target after splash (force auth first)
  useEffect(() => {
    if (showSplash) return;
    setTarget('auth');
  }, [showSplash]);

  // Navigate when target resolves
  React.useEffect(() => {
    switch (target) {
      case 'auth':
        router.replace('/login' as any);
        break;
      case 'onboarding':
        router.replace('/onboarding' as any);
        break;
      case 'tabs':
        router.replace('/' as any);
        break;
      default:
        break;
    }
  }, [target, router]);

  if (showSplash) {
    return <ProSplash onComplete={() => setShowSplash(false)} />;
  }

  if (target === 'unknown') {
    return (
      <ThemeProvider value={DarkTheme}>
        <StatusBar style="light" backgroundColor="#000814" />
      </ThemeProvider>
    );
  }

  return (
    <ErrorBoundary>
      <ThemeProvider value={DarkTheme}>
        <Stack>
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="onboarding/index" options={{ headerShown: false }} />
          <Stack.Screen name="onboarding/sport" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="workout/[id]" options={{ headerShown: false }} />
        </Stack>
        <StatusBar style="light" backgroundColor="#000814" />
      </ThemeProvider>
    </ErrorBoundary>
  );
}
