import { Redirect, Stack, router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { CurrencyPicker, EXPIRY_WARNING_DAYS, SubscriptionBadge } from '@/components/salon';
import { Avatar, Btn, Card, Field, H, IconTile, Row, Screen, Txt, confirmAction, type IconName } from '@/components/ui';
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
  const stats: { label: string; n: number; icon: IconName; bg: string; fg: string }[] = [
    { label: t('statSalons'), n: app.salons.length, icon: 'storefront', bg: colors.primarySoft, fg: colors.primary },
    { label: t('statActive'), n: active.length, icon: 'checkmark-circle', bg: colors.successSoft, fg: colors.success },
    { label: t('statExpiring'), n: expiring.length, icon: 'hourglass', bg: colors.warningSoft, fg: colors.warning },
    { label: t('statBookings'), n: app.bookings.length, icon: 'calendar', bg: colors.infoSoft, fg: colors.info },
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

      <Row style={{ flexWrap: 'wrap', gap: 12 }}>
        {stats.map((s) => (
          <Card key={s.label} style={{ width: '47%', flexGrow: 1 }}>
            <Row style={{ gap: 12 }}>
              <IconTile icon={s.icon} bg={s.bg} fg={s.fg} />
              <View>
                <Txt weight="black" size={24} style={{ lineHeight: 30 }}>{s.n}</Txt>
                <Txt size={12} color={colors.muted}>{s.label}</Txt>
              </View>
            </Row>
          </Card>
        ))}
      </Row>

      <H>{t('salons')}</H>
      {app.salons.map((s) => (
        <Card key={s.id} onPress={() => router.push({ pathname: '/admin/salon', params: { id: s.id } })}>
          <Row style={{ alignItems: 'flex-start', gap: 12 }}>
            <Avatar name={s.name} />
            <View style={{ flex: 1, gap: 2 }}>
              <Txt weight="bold" size={16}>{s.name}</Txt>
              <Txt size={13} color={colors.muted}>{`${s.code} · ${t(s.type)}`}</Txt>
              <Txt size={13} color={colors.muted}>{t('paidUntil', { date: T.dateFull(s.paidUntil) })}</Txt>
              <View style={{ marginTop: 6 }}>
                <SubscriptionBadge salon={s} />
              </View>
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
