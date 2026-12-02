import { Ionicons } from '@expo/vector-icons';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Banner, Btn, Card, Chip, Empty, Field, H, P, Row, Screen } from '@/components/ui';
import { availableSlots, isSalonActive, staffFor } from '@/lib/booking';
import { addDays, nowMinutes, parseDate, todayStr } from '@/lib/dates';
import { useT } from '@/lib/i18n';
import { createBooking, setProfile, useApp } from '@/lib/store';
import { colors } from '@/lib/theme';

const DAYS_AHEAD = 14;

export default function Book() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const app = useApp();
  const T = useT();
  const { t } = T;
  const salon = app.salons.find((s) => s.code === String(code).toUpperCase());

  const today = todayStr();
  const [step, setStep] = useState(1);
  const [picked, setPicked] = useState<string[]>([]);
  const [staffId, setStaffId] = useState<string | undefined>(undefined);
  const [date, setDate] = useState(today);
  const [start, setStart] = useState<number | null>(null);
  const [name, setName] = useState(app.profile.name);
  const [phone, setPhone] = useState(app.profile.phone);
  const [taken, setTaken] = useState(false);

  const services = app.services.filter((s) => s.salonId === salon?.id && s.active);
  const chosen = services.filter((s) => picked.includes(s.id));
  const duration = chosen.reduce((n, s) => n + s.duration, 0);
  const total = chosen.reduce((n, s) => n + s.price, 0);
  const candidates = salon ? staffFor(app, salon.id, picked) : [];
  const pool = staffId ? candidates.filter((m) => m.id === staffId) : candidates;
  const slots = salon ? availableSlots(app.bookings, salon, pool, date, duration, today, nowMinutes()) : [];

  if (!salon || !isSalonActive(salon, today)) {
    return (
      <Screen>
        <Stack.Screen options={{ title: t('bookNow') }} />
        <Empty icon="storefront-outline" text={t(salon ? 'notAccepting' : 'salonNotFound')} />
        <Btn title={t('back')} onPress={() => router.back()} />
      </Screen>
    );
  }

  const toggle = (id: string) => {
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
    setStaffId(undefined);
    setStart(null);
  };

  const canNext =
    step === 1 ? picked.length > 0
    : step === 2 ? candidates.length > 0
    : step === 3 ? start !== null
    : name.trim().length > 1 && phone.trim().length >= 6;

  const submit = () => {
    if (start === null) return;
    setProfile(name, phone);
    const result = createBooking({ salonId: salon.id, serviceIds: picked, staffId, date, start });
    if (typeof result === 'string') {
      // Someone else took the slot (or the salon changed) while this form was open.
      setTaken(true);
      setStart(null);
      setStep(3);
      return;
    }
    router.dismissTo('/');
    router.push({ pathname: '/bookings', params: { sent: '1' } });
  };

  const staffLabel = staffId ? candidates.find((m) => m.id === staffId)?.name ?? '' : t('anyStaff');

  return (
    <Screen
      footer={
        <View style={{ gap: 10 }}>
          {picked.length ? (
            <Row style={{ justifyContent: 'space-between' }}>
              <P muted>{`${t('duration')}: ${t('minutes', { n: duration })}`}</P>
              <Text style={{ fontWeight: '800', fontSize: 17, color: colors.primary }}>{T.money(total, salon.currency)}</Text>
            </Row>
          ) : null}
          <Row>
            {step > 1 ? <Btn title={t('back')} variant="outline" onPress={() => setStep(step - 1)} style={{ flex: 1 }} /> : null}
            <Btn
              title={step === 4 ? t('confirmBooking') : t('next')}
              disabled={!canNext}
              onPress={() => (step === 4 ? submit() : setStep(step + 1))}
              style={{ flex: 2 }}
            />
          </Row>
        </View>
      }>
      <Stack.Screen options={{ title: salon.name }} />

      <View style={{ gap: 8 }}>
        <Row style={{ gap: 6 }}>
          {[1, 2, 3, 4].map((n) => (
            <View key={n} style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: n <= step ? colors.accent : colors.border }} />
          ))}
        </Row>
        <P muted>{t('step', { n: step })}</P>
      </View>

      {step === 1 ? (
        <>
          <H>{t('chooseServices')}</H>
          {services.map((s) => {
            const on = picked.includes(s.id);
            return (
              <Pressable
                key={s.id}
                onPress={() => toggle(s.id)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}>
                <Card style={on ? { borderColor: colors.primary, backgroundColor: colors.primarySoft } : undefined}>
                  <Row>
                    <Ionicons name={on ? 'checkbox' : 'square-outline'} size={24} color={on ? colors.primary : colors.muted} />
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text }}>{s.name}</Text>
                      <P muted>{t('minutes', { n: s.duration })}</P>
                    </View>
                    <Text style={{ fontWeight: '800', color: colors.primary }}>{T.money(s.price, salon.currency)}</Text>
                  </Row>
                </Card>
              </Pressable>
            );
          })}
        </>
      ) : null}

      {step === 2 ? (
        <>
          <H>{t('chooseStaff')}</H>
          {candidates.length ? (
            [{ id: undefined as string | undefined, name: t('anyStaff') }, ...candidates].map((m) => {
              const on = staffId === m.id;
              return (
                <Pressable
                  key={m.id ?? 'any'}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  onPress={() => {
                    setStaffId(m.id);
                    setStart(null);
                  }}>
                  <Card style={on ? { borderColor: colors.primary, backgroundColor: colors.primarySoft } : undefined}>
                    <Row>
                      <Ionicons name={m.id ? 'person-circle-outline' : 'people-outline'} size={28} color={colors.primary} />
                      <Text style={{ flex: 1, fontSize: 16, fontWeight: '700', color: colors.text }}>{m.name}</Text>
                      <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={22} color={on ? colors.primary : colors.muted} />
                    </Row>
                  </Card>
                </Pressable>
              );
            })
          ) : (
            <Banner tone="warning" text={t('noStaffForServices')} />
          )}
        </>
      ) : null}

      {step === 3 ? (
        <>
          <H>{t('chooseTime')}</H>
          {taken ? <Banner tone="warning" text={t('slotTaken')} /> : null}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(today, i)).map((d) => {
              const on = d === date;
              const dt = parseDate(d);
              return (
                <Pressable
                  key={d}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  onPress={() => {
                    setDate(d);
                    setStart(null);
                    setTaken(false);
                  }}
                  style={{
                    width: 64, paddingVertical: 10, borderRadius: 14, alignItems: 'center', gap: 2, borderWidth: 1,
                    borderColor: on ? colors.primary : colors.border, backgroundColor: on ? colors.primary : colors.card,
                  }}>
                  <Text style={{ fontSize: 12, color: on ? '#fff' : colors.muted }}>{d === today ? t('today') : T.dayShort(dt.getDay())}</Text>
                  <Text style={{ fontSize: 20, fontWeight: '800', color: on ? '#fff' : colors.text }}>{dt.getDate()}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <P muted>{T.date(date)}</P>
          {slots.length ? (
            <Row style={{ flexWrap: 'wrap' }}>
              {slots.map((s) => (
                <Chip key={s} label={T.time(s)} selected={start === s} onPress={() => setStart(s)} />
              ))}
            </Row>
          ) : (
            <Empty icon="time-outline" text={t('noSlots')} />
          )}
        </>
      ) : null}

      {step === 4 && start !== null ? (
        <>
          <H>{t('confirmBooking')}</H>
          <Card>
            {chosen.map((s) => (
              <Row key={s.id} style={{ justifyContent: 'space-between' }}>
                <P>{s.name}</P>
                <P>{T.money(s.price, salon.currency)}</P>
              </Row>
            ))}
            <View style={{ height: 1, backgroundColor: colors.border }} />
            <Row style={{ justifyContent: 'space-between' }}>
              <P muted>{t('date')}</P>
              <P>{T.date(date)}</P>
            </Row>
            <Row style={{ justifyContent: 'space-between' }}>
              <P muted>{t('time')}</P>
              <P>{`${T.time(start)} – ${T.time(start + duration)}`}</P>
            </Row>
            <Row style={{ justifyContent: 'space-between' }}>
              <P muted>{t('staffMember')}</P>
              <P>{staffLabel}</P>
            </Row>
            <Row style={{ justifyContent: 'space-between' }}>
              <P style={{ fontWeight: '800' }}>{t('total')}</P>
              <P style={{ fontWeight: '800', color: colors.primary }}>{T.money(total, salon.currency)}</P>
            </Row>
          </Card>
          <Field label={t('yourName')} value={name} onChangeText={setName} autoComplete="name" />
          <Field
            label={t('yourPhone')}
            hint={t('phoneHint')}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            autoComplete="tel"
          />
        </>
      ) : null}
    </Screen>
  );
}
