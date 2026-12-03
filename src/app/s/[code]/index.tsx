import { Ionicons } from '@expo/vector-icons';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Stars } from '@/components/salon';
import { Banner, Btn, Card, Check, Empty, H, IconBtn, ListRow, Row, Screen, Title, Txt } from '@/components/ui';
import { activeOffer, discounted, isOpenNow, isSalonActive, ratingOf } from '@/lib/booking';
import { todayStr } from '@/lib/dates';
import { useT } from '@/lib/i18n';
import { callSalon, mapSalon } from '@/lib/share';
import { rememberSalon, toggleFavorite, useApp } from '@/lib/store';
import { colors } from '@/lib/theme';

export default function SalonPage() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const app = useApp();
  const T = useT();
  const { t } = T;
  const [picked, setPicked] = useState<string[]>([]);
  const [open, setOpen] = useState<'hours' | 'reviews' | null>(null);
  const salon = app.salons.find((s) => s.code === String(code).toUpperCase());

  useEffect(() => {
    if (salon) rememberSalon(salon.code);
  }, [salon?.code]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!salon) {
    return (
      <Screen>
        <Stack.Screen options={{ title: '' }} />
        <Empty text={t('salonNotFound')} />
        <Btn title={t('home')} onPress={() => router.replace('/')} />
      </Screen>
    );
  }

  const today = todayStr();
  const active = isSalonActive(salon, today);
  const services = app.services.filter((s) => s.salonId === salon.id && s.active);
  const hasStaff = app.staff.some((m) => m.salonId === salon.id && m.active);
  const offer = activeOffer(app.offers, salon.id, today);
  const reviews = app.reviews.filter((r) => r.salonId === salon.id);
  const rating = ratingOf(app, salon.id);
  const favorite = app.favorites.includes(salon.code);
  const unread = app.messages.some((m) => m.salonId === salon.id && m.customerId === app.profile.id && m.from === 'salon' && !m.read);
  const weekday = new Date().getDay();

  const chosen = services.filter((s) => picked.includes(s.id));
  const total = discounted(chosen.reduce((n, s) => n + s.price, 0), offer);
  const canBook = active && hasStaff;

  const facts = [
    t(isOpenNow(salon) ? 'openNow' : 'closedNow'),
    rating.count ? `★ ${rating.avg.toFixed(1)}` : null,
    t(salon.type),
  ].filter(Boolean);

  return (
    <Screen
      footer={
        canBook ? (
          <Btn
            title={chosen.length ? `${t('pickTime')} · ${T.money(total, salon.currency)}` : t('pickServiceFirst')}
            disabled={!chosen.length}
            onPress={() => router.push({ pathname: '/s/[code]/book', params: { code: salon.code, ids: picked.join(',') } })}
          />
        ) : undefined
      }>
      <Stack.Screen
        options={{
          title: '',
          headerRight: () => (
            <IconBtn
              icon={favorite ? 'heart' : 'heart-outline'}
              color={favorite ? colors.danger : colors.text}
              label={t(favorite ? 'removeFavorite' : 'addFavorite')}
              onPress={() => toggleFavorite(salon.code)}
            />
          ),
        }}
      />

      <View style={{ gap: 4 }}>
        <Title>{salon.name}</Title>
        <Txt size={15} color={colors.muted}>{facts.join(' · ')}</Txt>
        {salon.address ? <Txt size={15} color={colors.muted}>{salon.address}</Txt> : null}
      </View>

      <Row>
        {salon.phone ? <Btn small variant="outline" icon="call-outline" title={t('call')} onPress={() => callSalon(salon)} style={{ flex: 1 }} /> : null}
        <Btn
          small
          variant="outline"
          icon={unread ? 'chatbubble' : 'chatbubble-outline'}
          title={t('chat')}
          onPress={() => router.push(`/chat/${salon.code}`)}
          style={{ flex: 1 }}
        />
        {salon.address ? <Btn small variant="outline" icon="navigate-outline" title={t('directions')} onPress={() => mapSalon(salon)} style={{ flex: 1 }} /> : null}
      </Row>

      {active ? null : <Banner tone="warning" text={t('notAccepting')} />}
      {offer ? (
        <Card>
          <Txt weight="bold">{`${offer.title} — ${t('offerOff', { n: offer.percent })}`}</Txt>
          <Txt size={14} color={colors.muted}>{t('offerUntil', { date: T.dateFull(offer.until) })}</Txt>
        </Card>
      ) : null}

      <View>
        <H>{t('services')}</H>
        {services.length ? (
          services.map((s) => {
            const on = picked.includes(s.id);
            return (
              <Pressable
                key={s.id}
                disabled={!canBook}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                onPress={() => setPicked((p) => (on ? p.filter((x) => x !== s.id) : [...p, s.id]))}>
                <ListRow
                  title={s.name}
                  subtitle={`${t('minutes', { n: s.duration })} · ${T.money(discounted(s.price, offer), salon.currency)}`}
                  trailing={canBook ? <Check on={on} /> : undefined}
                />
              </Pressable>
            );
          })
        ) : (
          <Empty text={t('noServices')} />
        )}

        <ListRow
          title={t('hours')}
          subtitle={salon.hours[weekday].open ? `${T.time(salon.hours[weekday].from)} – ${T.time(salon.hours[weekday].to)}` : t('closed')}
          trailing={<Ionicons name={open === 'hours' ? 'chevron-up' : 'chevron-down'} size={18} color="#C4C4C7" />}
          onPress={() => setOpen(open === 'hours' ? null : 'hours')}
          chevron={false}
        />
        {open === 'hours' ? (
          <Card style={{ marginVertical: 10 }}>
            {salon.hours.map((h, i) => (
              <Row key={i} style={{ justifyContent: 'space-between' }}>
                <Txt size={15} weight={i === weekday ? 'bold' : 'regular'}>{T.dayName(i)}</Txt>
                <Txt size={15} weight={i === weekday ? 'bold' : 'regular'} color={h.open ? colors.text : colors.muted}>
                  {h.open ? `${T.time(h.from)} – ${T.time(h.to)}` : t('closed')}
                </Txt>
              </Row>
            ))}
          </Card>
        ) : null}

        {reviews.length ? (
          <ListRow
            title={t('reviews')}
            subtitle={`★ ${rating.avg.toFixed(1)} · ${t('reviewsCount', { n: rating.count })}`}
            trailing={<Ionicons name={open === 'reviews' ? 'chevron-up' : 'chevron-down'} size={18} color="#C4C4C7" />}
            onPress={() => setOpen(open === 'reviews' ? null : 'reviews')}
            chevron={false}
            last={open !== 'reviews'}
          />
        ) : null}
        {open === 'reviews'
          ? reviews.map((r) => (
              <View key={r.id} style={{ paddingVertical: 12, gap: 4 }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <Txt weight="bold" size={15}>{r.customerName}</Txt>
                  <Stars value={r.rating} size={14} />
                </Row>
                {r.comment ? <Txt size={15} color={colors.muted}>{r.comment}</Txt> : null}
              </View>
            ))
          : null}
      </View>
    </Screen>
  );
}
