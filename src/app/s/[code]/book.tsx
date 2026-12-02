import { Ionicons } from '@expo/vector-icons';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { DayStrip } from '@/components/DayStrip';
import { Avatar, Banner, Btn, Card, Check, Chip, Divider, Empty, Field, H, IconTile, Row, Screen, Txt } from '@/components/ui';
import { activeOffer, availableSlots, discounted, isSalonActive, staffFor } from '@/lib/booking';
import { addDays, nowMinutes, todayStr } from '@/lib/dates';
import { useT, type TKey } from '@/lib/i18n';
import { createBooking, setProfile, useApp } from '@/lib/store';
import { colors } from '@/lib/theme';

const DAYS_AHEAD = 14;
const STEP_TITLES: TKey[] = ['chooseServices', 'chooseStaff', 'chooseTime', 'confirmBooking'];
const PARTS: { key: TKey; from: number; to: number }[] = [
  { key: 'morning', from: 0, to: 720 },
  { key: 'afternoon', from: 720, to: 1020 },
  { key: 'evening', from: 1020, to: 1440 },
];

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
  const subtotal = chosen.reduce((n, s) => n + s.price, 0);
  const offer = salon ? activeOffer(app.offers, salon.id, today) : undefined;
  const total = discounted(subtotal, offer);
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
        <View style={{ gap: 12 }}>
          {picked.length ? (
            <Row style={{ justifyContent: 'space-between' }}>
              <View>
                <Txt size={12} color={colors.muted}>{`${t('selectedCount', { n: picked.length })} · ${t('minutes', { n: duration })}`}</Txt>
                <Txt weight="black" size={20} color={colors.primary}>{T.money(total, salon.currency)}</Txt>
              </View>
              {step > 1 ? <Btn small variant="outline" title={t('back')} onPress={() => setStep(step - 1)} /> : null}
            </Row>
          ) : null}
          <Btn
            title={step === 4 ? t('confirmBooking') : t('next')}
            disabled={!canNext}
            onPress={() => (step === 4 ? submit() : setStep(step + 1))}
          />
        </View>
      }>
      <Stack.Screen options={{ title: salon.name }} />

      <Row style={{ gap: 6 }}>
        {[1, 2, 3, 4].map((n) => (
          <View key={n} style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: n <= step ? colors.primary : colors.border }} />
        ))}
      </Row>
      <View>
        <Txt weight="medium" size={13} color={colors.accent}>{t('step', { n: step })}</Txt>
        <H style={{ marginTop: 0, fontSize: 22 }}>{t(STEP_TITLES[step - 1])}</H>
      </View>

      {step === 1
        ? services.map((s) => {
            const on = picked.includes(s.id);
            return (
              <Pressable key={s.id} onPress={() => toggle(s.id)} accessibilityRole="checkbox" accessibilityState={{ checked: on }}>
                <Card style={on ? { borderColor: colors.primary, backgroundColor: '#F4FAF8' } : undefined}>
                  <Row>
                    <View style={{ flex: 1, gap: 2 }}>
                      <Txt weight="bold" size={16}>{s.name}</Txt>
                      <Txt size={13} color={colors.muted}>{t('minutes', { n: s.duration })}</Txt>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Txt weight="black" size={16}>{T.money(discounted(s.price, offer), salon.currency)}</Txt>
                      {offer ? <Txt size={12} color={colors.muted} style={{ textDecorationLine: 'line-through' }}>{T.money(s.price, salon.currency)}</Txt> : null}
                    </View>
                    <Check on={on} />
                  </Row>
                </Card>
              </Pressable>
            );
          })
        : null}

      {step === 2 ? (
        candidates.length ? (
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
                <Card style={on ? { borderColor: colors.primary, backgroundColor: '#F4FAF8' } : undefined}>
                  <Row style={{ gap: 12 }}>
                    {m.id ? <Avatar name={m.name} /> : <IconTile icon="people" size={46} />}
                    <Txt weight="bold" size={16} style={{ flex: 1 }}>{m.name}</Txt>
                    <Check on={on} />
                  </Row>
                </Card>
              </Pressable>
            );
          })
        ) : (
          <Banner tone="warning" text={t('noStaffForServices')} />
        )
      ) : null}

      {step === 3 ? (
        <>
          {taken ? <Banner tone="warning" text={t('slotTaken')} /> : null}
          <DayStrip
            days={Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(today, i))}
            value={date}
            onChange={(d) => {
              setDate(d);
              setStart(null);
              setTaken(false);
            }}
          />
          <Txt weight="bold" size={15}>{T.date(date)}</Txt>
          {slots.length ? (
            PARTS.map((part) => {
              const list = slots.filter((s) => s >= part.from && s < part.to);
              if (!list.length) return null;
              return (
                <View key={part.key} style={{ gap: 10 }}>
                  <Row style={{ gap: 6 }}>
                    <Ionicons name={part.key === 'morning' ? 'sunny-outline' : part.key === 'afternoon' ? 'partly-sunny-outline' : 'moon-outline'} size={16} color={colors.muted} />
                    <Txt weight="medium" size={13} color={colors.muted}>{t(part.key)}</Txt>
                  </Row>
                  <Row style={{ flexWrap: 'wrap', gap: 8 }}>
                    {list.map((s) => (
                      <Chip key={s} label={T.time(s)} selected={start === s} onPress={() => setStart(s)} style={{ width: '31.4%', paddingHorizontal: 4 }} />
                    ))}
                  </Row>
                </View>
              );
            })
          ) : (
            <Empty icon="time-outline" text={t('noSlots')} />
          )}
        </>
      ) : null}

      {step === 4 && start !== null ? (
        <>
          <Card style={{ gap: 12 }}>
            <Row style={{ gap: 12 }}>
              <IconTile icon="calendar" />
              <View style={{ flex: 1 }}>
                <Txt weight="bold" size={16}>{T.date(date)}</Txt>
                <Txt size={14} color={colors.muted}>{`${T.time(start)} – ${T.time(start + duration)}`}</Txt>
              </View>
            </Row>
            <Row style={{ gap: 12 }}>
              <IconTile icon="person" />
              <View style={{ flex: 1 }}>
                <Txt size={13} color={colors.muted}>{t('staffMember')}</Txt>
                <Txt weight="bold" size={16}>{staffLabel}</Txt>
              </View>
            </Row>
            <Divider />
            {chosen.map((s) => (
              <Row key={s.id} style={{ justifyContent: 'space-between' }}>
                <Txt>{s.name}</Txt>
                <Txt weight="medium">{T.money(s.price, salon.currency)}</Txt>
              </Row>
            ))}
            {offer ? (
              <Row style={{ justifyContent: 'space-between' }}>
                <Txt color={colors.success}>{`${t('discount')} · ${offer.title} (${offer.percent}%)`}</Txt>
                <Txt weight="medium" color={colors.success}>{`− ${T.money(subtotal - total, salon.currency)}`}</Txt>
              </Row>
            ) : null}
            <Divider />
            <Row style={{ justifyContent: 'space-between' }}>
              <Txt weight="bold" size={16}>{t('total')}</Txt>
              <Txt weight="black" size={18} color={colors.primary}>{T.money(total, salon.currency)}</Txt>
            </Row>
          </Card>
          <Field label={t('yourName')} icon="person-outline" value={name} onChangeText={setName} autoComplete="name" />
          <Field label={t('yourPhone')} icon="call-outline" hint={t('phoneHint')} value={phone} onChangeText={setPhone} keyboardType="phone-pad" autoComplete="tel" />
        </>
      ) : null}
    </Screen>
  );
}
