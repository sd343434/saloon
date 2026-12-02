import { Redirect, Stack, router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { CurrencyPicker, EXPIRY_WARNING_DAYS, SubscriptionBadge } from '@/components/salon';
import { Badge, Btn, Card, Field, H, P, Row, Screen, confirmAction } from '@/components/ui';
import { isSalonActive } from '@/lib/booking';
import { daysBetween, todayStr } from '@/lib/dates';
import { useT } from '@/lib/i18n';
import { logout, resetDemo, setPlatform, useApp } from '@/lib/store';
import { colors } from '@/lib/theme';

export default function Admin() {
  const app = useApp();
  const T = useT();
  const { t } = T;
  const [fee, setFee] = useState(String(app.platform.monthlyFee));
  const [pin, setPin] = useState(app.platform.adminPin);
  const [saved, setSaved] = useState(false);
  if (app.session.role !== 'admin') return <Redirect href="/login" />;

  const today = todayStr();
  const active = app.salons.filter((s) => isSalonActive(s, today));
  const expiring = active.filter((s) => daysBetween(today, s.paidUntil) <= EXPIRY_WARNING_DAYS);
  const stats: [string, number][] = [
    [t('statSalons'), app.salons.length],
    [t('statActive'), active.length],
    [t('statExpiring'), expiring.length],
    [t('statBookings'), app.bookings.length],
  ];

  const saveSettings = () => {
    const n = Number(fee.replace(',', '.'));
    setPlatform({
      monthlyFee: Number.isFinite(n) && n >= 0 ? n : app.platform.monthlyFee,
      adminPin: pin.trim() || app.platform.adminPin,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <Screen footer={<Btn title={t('addSalon')} icon="add" onPress={() => router.push('/admin/salon')} />}>
      <Stack.Screen options={{ title: t('adminTitle') }} />

      <Row style={{ gap: 8 }}>
        {stats.map(([label, n]) => (
          <Card key={label} style={{ flex: 1, alignItems: 'center', paddingHorizontal: 4, gap: 2 }}>
            <Text style={{ fontSize: 22, fontWeight: '800', color: colors.primary }}>{n}</Text>
            <Text style={{ fontSize: 11, color: colors.muted, textAlign: 'center' }}>{label}</Text>
          </Card>
        ))}
      </Row>

      <H>{t('salons')}</H>
      {app.salons.map((s) => (
        <Card key={s.id} onPress={() => router.push({ pathname: '/admin/salon', params: { id: s.id } })}>
          <Row style={{ alignItems: 'flex-start' }}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text }}>{s.name}</Text>
              <P muted>{`${s.code} · ${t('paidUntil', { date: T.dateFull(s.paidUntil) })}`}</P>
            </View>
            <View style={{ gap: 6, alignItems: 'flex-end' }}>
              <SubscriptionBadge salon={s} />
              <Badge label={t(s.type)} tone={s.type === 'men' ? 'info' : 'warning'} />
            </View>
          </Row>
        </Card>
      ))}

      <H>{t('platformSettings')}</H>
      <Card style={{ gap: 12 }}>
        <Field label={`${t('monthlyFee')} (${app.platform.currency})`} value={fee} onChangeText={setFee} keyboardType="decimal-pad" />
        <CurrencyPicker value={app.platform.currency} onChange={(currency) => setPlatform({ currency })} />
        <Field label={t('adminPin')} value={pin} onChangeText={setPin} keyboardType="number-pad" />
        <Btn title={saved ? t('saved') : t('save')} icon={saved ? 'checkmark' : undefined} onPress={saveSettings} />
      </Card>

      <Btn
        title={t('resetDemo')}
        variant="ghost"
        icon="refresh"
        onPress={() =>
          confirmAction(t('resetDemo'), t('resetConfirm'), t('yes'), t('no'), () => {
            router.dismissTo('/');
            resetDemo();
          })
        }
      />
      <Btn
        title={t('logout')}
        variant="danger"
        icon="log-out-outline"
        onPress={() => {
          router.dismissTo('/');
          logout();
        }}
      />
    </Screen>
  );
}
