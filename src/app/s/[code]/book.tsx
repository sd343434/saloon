import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView } from 'react-native';

import { DayStrip } from '@/components/DayStrip';
import { Banner, Btn, Chip, Empty, Field, H, Row, Screen, Txt } from '@/components/ui';
import { activeOffer, availableSlots, discounted, isSalonActive, staffFor } from '@/lib/booking';
import { addDays, nowMinutes, todayStr } from '@/lib/dates';
import { useT } from '@/lib/i18n';
import { createBooking, setProfile, useApp } from '@/lib/store';
import { colors } from '@/lib/theme';

const DAYS_AHEAD = 14;

/** Second and last booking step: staff, day, time and contact details on one screen. */
export default function Book() {
  const { code, ids } = useLocalSearchParams<{ code: string; ids?: string }>();
  const app = useApp();
  const T = useT();
  const { t } = T;
  const salon = app.salons.find((s) => s.code === String(code).toUpperCase());

  const today = todayStr();
  const [staffId, setStaffId] = useState<string | undefined>(undefined);
  const [date, setDate] = useState(today);
  const [start, setStart] = useState<number | null>(null);
  const [name, setName] = useState(app.profile.name);
  const [phone, setPhone] = useState(app.profile.phone);
  const [taken, setTaken] = useState(false);

  const picked = (ids ?? '').split(',').filter(Boolean);
  const chosen = app.services.filter((s) => s.salonId === salon?.id && s.active && picked.includes(s.id));

  if (!salon || !isSalonActive(salon, today, app.platform.graceDays) || !chosen.length) {
    return (
      <Screen>
        <Stack.Screen options={{ title: t('pickTime') }} />
        <Empty text={t(!salon ? 'salonNotFound' : chosen.length ? 'notAccepting' : 'pickServiceFirst')} />
        <Btn title={t('back')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      </Screen>
    );
  }

  const serviceIds = chosen.map((s) => s.id);
  const duration = chosen.reduce((n, s) => n + s.duration, 0);
  const offer = activeOffer(app.offers, salon.id, today);
  const total = discounted(chosen.reduce((n, s) => n + s.price, 0), offer);
  const candidates = staffFor(app, salon.id, serviceIds);
  const pool = staffId ? candidates.filter((m) => m.id === staffId) : candidates;
  const slots = availableSlots(app.bookings, salon, pool, date, duration, today, nowMinutes());
  const ready = start !== null && name.trim().length > 1 && phone.trim().length >= 6;

  const submit = () => {
    if (start === null) return;
    setProfile(name, phone);
    const result = createBooking({ salonId: salon.id, serviceIds, staffId, date, start });
    if (typeof result === 'string') {
      // Someone else took the slot (or the salon changed) while this screen was open.
      setTaken(true);
      setStart(null);
      return;
    }
    router.dismissTo('/');
    router.push({ pathname: '/bookings', params: { sent: '1' } });
  };

  return (
    <Screen footer={<Btn title={`${t('confirmBooking')} · ${T.money(total, salon.currency)}`} disabled={!ready} onPress={submit} />}>
      <Stack.Screen options={{ title: t('pickTime') }} />

      <Txt size={15} color={colors.muted}>
        {`${chosen.map((s) => s.name).join(' + ')} · ${t('minutes', { n: duration })}`}
      </Txt>

      {candidates.length ? (
        <>
          {candidates.length > 1 ? (
            <>
              <H style={{ marginTop: 4 }}>{t('staffMember')}</H>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
                {[{ id: undefined as string | undefined, name: t('anyStaff') }, ...candidates].map((m) => (
                  <Chip
                    key={m.id ?? 'any'}
                    label={m.name}
                    selected={staffId === m.id}
                    onPress={() => {
                      setStaffId(m.id);
                      setStart(null);
                    }}
                  />
                ))}
              </ScrollView>
            </>
          ) : null}

          <H style={{ marginTop: 4 }}>{T.date(date)}</H>
          <DayStrip
            days={Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(today, i))}
            value={date}
            onChange={(d) => {
              setDate(d);
              setStart(null);
              setTaken(false);
            }}
          />
          {taken ? <Banner tone="warning" text={t('slotTaken')} /> : null}
          {slots.length ? (
            <Row style={{ flexWrap: 'wrap', gap: 8 }}>
              {slots.map((s) => (
                <Chip key={s} label={T.time(s)} selected={start === s} onPress={() => setStart(s)} style={{ width: '31.4%', paddingHorizontal: 4 }} />
              ))}
            </Row>
          ) : (
            <Empty text={t('noSlots')} />
          )}

          <H>{t('yourDetails')}</H>
          <Field label={t('yourName')} value={name} onChangeText={setName} autoComplete="name" />
          <Field label={t('yourPhone')} hint={t('phoneHint')} value={phone} onChangeText={setPhone} keyboardType="phone-pad" autoComplete="tel" />
        </>
      ) : (
        <Banner tone="warning" text={t('noStaffForServices')} />
      )}
    </Screen>
  );
}
