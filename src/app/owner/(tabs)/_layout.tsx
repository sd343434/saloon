import { Ionicons } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { Pressable, type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { IconName } from '@/components/ui';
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
        headerTitleStyle: { fontFamily: fonts.bold, fontSize: 18 },
        headerTitle: salon.name,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: '#A3AFAB',
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 18 },
        tabBarStyle: { borderTopColor: colors.border, backgroundColor: colors.card, height: 66 + insets.bottom, paddingTop: 6 },
        sceneStyle: { backgroundColor: colors.bg },
        headerLeft: () => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('home')}
            onPress={() => router.dismissTo('/')}
            style={{ width: 40, height: 40, borderRadius: 20, marginHorizontal: 14, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="home-outline" size={19} color={colors.text} />
          </Pressable>
        ),
      }}>
      <Tabs.Screen name="index" options={{ tabBarLabel: t('tabBookings'), tabBarIcon: icon('calendar') }} />
      <Tabs.Screen name="chats" options={{ tabBarLabel: t('tabMessages'), tabBarIcon: icon('chatbubbles'), tabBarBadge: unread || undefined }} />
      <Tabs.Screen name="services" options={{ tabBarLabel: t('tabServices'), tabBarIcon: icon('cut') }} />
      <Tabs.Screen name="staff" options={{ tabBarLabel: t('tabStaff'), tabBarIcon: icon('people') }} />
      <Tabs.Screen name="salon" options={{ tabBarLabel: t('tabSalon'), tabBarIcon: icon('storefront') }} />
    </Tabs>
  );
}
