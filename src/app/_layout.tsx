import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { Loading } from '@/components/ui';
import { applyDirection } from '@/lib/i18n';
import { hydrate, useApp } from '@/lib/store';
import { colors } from '@/lib/theme';

export default function RootLayout() {
  const { ready, lang } = useApp();

  useEffect(() => {
    hydrate();
  }, []);

  useEffect(() => {
    if (ready) applyDirection(lang);
  }, [ready, lang]);

  if (!ready) return <Loading />;

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: '700' },
          headerTitleAlign: 'center',
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: colors.bg },
        }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="owner/(tabs)" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}
