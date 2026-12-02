import { Ionicons } from '@expo/vector-icons';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { Text, View } from 'react-native';

import { Badge, Banner, Btn, Card, Chip, Empty, H, P, Row, Screen } from '@/components/ui';
import { isSalonActive } from '@/lib/booking';
import { todayStr } from '@/lib/dates';
import { useT } from '@/lib/i18n';
import { rememberSalon, useApp } from '@/lib/store';
import { colors } from '@/lib/theme';

export default function SalonPage() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const app = useApp();
  const T = useT();
  const { t } = T;
  const salon = app.salons.find((s) => s.code === String(code).toUpperCase());

  useEffect(() => {
    if (salon) rememberSalon(salon.code);
  }, [salon?.code]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!salon) {
    return (
      <Screen>
        <Stack.Screen options={{ title: '' }} />
        <Empty icon="storefront-outline" text={t('salonNotFound')} />
        <Btn title={t('home')} onPress={() => router.replace('/')} />
      </Screen>
    );
  }

  const active = isSalonActive(salon, todayStr());
  const services = app.services.filter((s) => s.salonId === salon.id && s.active);
  const team = app.staff.filter((m) => m.salonId === salon.id && m.active);
  const today = new Date().getDay();

  return (
    <Screen
      footer={
        <Btn
          title={t('bookNow')}
          icon="calendar-outline"
          disabled={!active || !services.length || !team.length}
          onPress={() => router.push(`/s/${salon.code}/book`)}
        />
      }>
      <Stack.Screen options={{ title: salon.name }} />

      <Card>
        <Row style={{ alignItems: 'flex-start' }}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={{ fontSize: 22, fontWeight: '800', color: colors.text }}>{salon.name}</Text>
            {salon.description ? <P muted>{salon.description}</P> : null}
          </View>
          <Badge label={t(salon.type)} tone={salon.type === 'men' ? 'info' : 'warning'} />
        </Row>
        {salon.address ? (
          <Row>
            <Ionicons name="location-outline" size={16} color={colors.muted} />
            <P style={{ flex: 1 }}>{salon.address}</P>
          </Row>
        ) : null}
        {salon.phone ? (
          <Row>
            <Ionicons name="call-outline" size={16} color={colors.muted} />
            <P style={{ writingDirection: 'ltr' }}>{salon.phone}</P>
          </Row>
        ) : null}
      </Card>

      {active ? null : <Banner tone="warning" text={t('notAccepting')} />}

      <H>{t('services')}</H>
      {services.length ? (
        <Card style={{ gap: 0, paddingVertical: 4 }}>
          {services.map((s, i) => (
            <Row key={s.id} style={{ paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderTopColor: colors.border }}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ fontSize: 16, fontWeight: '600', color: colors.text }}>{s.name}</Text>
                <P muted>{t('minutes', { n: s.duration })}</P>
              </View>
              <Text style={{ fontWeight: '800', color: colors.primary, fontSize: 16 }}>{T.money(s.price, salon.currency)}</Text>
            </Row>
          ))}
        </Card>
      ) : (
        <Empty icon="cut-outline" text={t('noServices')} />
      )}

      {team.length ? (
        <>
          <H>{t('team')}</H>
          <Row style={{ flexWrap: 'wrap' }}>
            {team.map((m) => (
              <Chip key={m.id} label={m.name} />
            ))}
          </Row>
        </>
      ) : null}

      <H>{t('hours')}</H>
      <Card style={{ gap: 6 }}>
        {salon.hours.map((h, i) => (
          <Row key={i} style={{ justifyContent: 'space-between' }}>
            <Text style={{ color: colors.text, fontWeight: i === today ? '800' : '400' }}>{T.dayName(i)}</Text>
            <Text style={{ color: h.open ? colors.text : colors.muted, fontWeight: i === today ? '800' : '400' }}>
              {h.open ? `${T.time(h.from)} – ${T.time(h.to)}` : t('closed')}
            </Text>
          </Row>
        ))}
      </Card>
    </Screen>
  );
}
