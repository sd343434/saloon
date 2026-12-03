import { Ionicons } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import type { ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconBtn, type IconName } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useOwnerSalon } from '@/lib/owner';
import { colors, fonts } from '@/lib/theme';

const icon = (name: IconName) =>
  function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    return <Ionicons name={name} color={typeof color === 'string' ? color : undefined} size={size} />;
  };

export default function OwnerTabs() {
  const { t } = useT();
  const { app, salon } = useOwnerSalon();
  const insets = useSafeAreaInsets();
  if (!salon) return <Redirect href="/login" />;
  const unread = app.messages.filter((m) => m.salonId === salon.id && m.from === 'customer' && !m.read).length;

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.bg },
        headerShadowVisible: false,
        headerTintColor: colors.text,
        headerTitleAlign: 'center',
        headerTitleStyle: { fontFamily: fonts.bold, fontSize: 17 },
        headerTitle: salon.name,
        tabBarActiveTintColor: colors.text,
        tabBarInactiveTintColor: '#B9B9BD',
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 18 },
        tabBarStyle: { borderTopColor: colors.border, backgroundColor: colors.bg, height: 64 + insets.bottom, paddingTop: 6 },
        sceneStyle: { backgroundColor: colors.bg },
        headerLeft: () => <IconBtn icon="home-outline" label={t('home')} onPress={() => router.dismissTo('/')} />,
      }}>
      <Tabs.Screen name="index" options={{ tabBarLabel: t('tabBookings'), tabBarIcon: icon('calendar-outline') }} />
      <Tabs.Screen name="more" options={{ tabBarLabel: t('more'), tabBarIcon: icon('menu-outline'), tabBarBadge: unread || undefined }} />
    </Tabs>
  );
}
