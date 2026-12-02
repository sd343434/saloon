import { Ionicons } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { Pressable, type ColorValue } from 'react-native';

import type { IconName } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useOwnerSalon } from '@/lib/owner';
import { colors } from '@/lib/theme';

const icon = (name: IconName) =>
  function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    return <Ionicons name={name} color={typeof color === 'string' ? color : undefined} size={size} />;
  };

export default function OwnerTabs() {
  const { t } = useT();
  const { salon } = useOwnerSalon();
  if (!salon) return <Redirect href="/login" />;

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: '#fff',
        headerTitleAlign: 'center',
        headerTitle: salon.name,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        headerLeft: () => (
          <Pressable accessibilityRole="button" accessibilityLabel={t('home')} onPress={() => router.dismissTo('/')} style={{ paddingHorizontal: 16, minHeight: 44, justifyContent: 'center' }}>
            <Ionicons name="home-outline" size={22} color="#fff" />
          </Pressable>
        ),
      }}>
      <Tabs.Screen name="index" options={{ tabBarLabel: t('tabBookings'), tabBarIcon: icon('calendar') }} />
      <Tabs.Screen name="services" options={{ tabBarLabel: t('tabServices'), tabBarIcon: icon('cut') }} />
      <Tabs.Screen name="staff" options={{ tabBarLabel: t('tabStaff'), tabBarIcon: icon('people') }} />
      <Tabs.Screen name="salon" options={{ tabBarLabel: t('tabSalon'), tabBarIcon: icon('storefront') }} />
    </Tabs>
  );
}
