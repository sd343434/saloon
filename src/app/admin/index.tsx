import { Redirect, Stack, router } from 'expo-router';
import { View } from 'react-native';

import { EXPIRY_WARNING_DAYS, SubscriptionBadge } from '@/components/salon';
import { Btn, IconBtn, ListRow, Screen, Txt } from '@/components/ui';
import { isSalonActive } from '@/lib/booking';
import { daysBetween, todayStr } from '@/lib/dates';
import { useT } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { colors } from '@/lib/theme';

export default function Admin() {
  const app = useApp();
  const T = useT();
  const { t } = T;
  if (app.session.role !== 'admin') return <Redirect href="/login" />;

  const today = todayStr();
  const active = app.salons.filter((s) => isSalonActive(s, today));
  const expiring = active.filter((s) => daysBetween(today, s.paidUntil) <= EXPIRY_WARNING_DAYS);

  return (
    <Screen footer={<Btn title={t('addSalon')} onPress={() => router.push('/admin/salon')} />}>
      <Stack.Screen
        options={{
          title: t('salons'),
          headerLeft: () => <IconBtn icon="home-outline" label={t('home')} onPress={() => router.dismissTo('/')} />,
          headerRight: () => <IconBtn icon="settings-outline" label={t('platformSettings')} onPress={() => router.push('/admin/settings')} />,
        }}
      />
      <Txt size={15} color={colors.muted}>
        {t('salonsSummary', { a: app.salons.length, b: active.length, c: expiring.length })}
      </Txt>
      <View>
        {app.salons.map((s, i) => (
          <ListRow
            key={s.id}
            title={s.name}
            subtitle={`${s.code} · ${t('paidUntil', { date: T.dateFull(s.paidUntil) })}`}
            trailing={<SubscriptionBadge salon={s} />}
            onPress={() => router.push({ pathname: '/admin/salon', params: { id: s.id } })}
            last={i === app.salons.length - 1}
          />
        ))}
      </View>
    </Screen>
  );
}
