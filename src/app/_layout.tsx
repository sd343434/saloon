import { Tajawal_400Regular, Tajawal_500Medium, Tajawal_700Bold, Tajawal_800ExtraBold, useFonts } from '@expo-google-fonts/tajawal';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { BackBtn, Loading } from '@/components/ui';
import { applyDirection } from '@/lib/i18n';
import { hydrate, useApp } from '@/lib/store';
import { colors, fonts } from '@/lib/theme';

export default function RootLayout() {
  const { ready, lang } = useApp();
  const [fontsLoaded] = useFonts({ Tajawal_400Regular, Tajawal_500Medium, Tajawal_700Bold, Tajawal_800ExtraBold });

  useEffect(() => {
    hydrate();
  }, []);

  useEffect(() => {
    if (ready) applyDirection(lang);
  }, [ready, lang]);

  if (!ready || !fontsLoaded) return <Loading />;

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.bg },
          headerShadowVisible: false,
          headerTintColor: colors.text,
          headerTitleStyle: { fontFamily: fonts.bold, fontSize: 18 },
          headerTitleAlign: 'center',
          headerBackVisible: false,
          headerLeft: () => <BackBtn />,
          contentStyle: { backgroundColor: colors.bg },
        }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="s/[code]/index" options={{ headerShown: false }} />
        <Stack.Screen name="owner/(tabs)" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}
