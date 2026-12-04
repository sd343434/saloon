import { Ionicons } from '@expo/vector-icons';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { Stars } from '@/components/salon';
import { Avatar, Banner, Btn, Check, Empty, H, IconBtn, Row, Screen, Txt, type IconName } from '@/components/ui';
import { activeOffer, discounted, isOpenNow, isSalonActive, ratingOf } from '@/lib/booking';
import { todayStr } from '@/lib/dates';
import { useT } from '@/lib/i18n';
import { callSalon, mapSalon, shareSalon, whatsappSalon } from '@/lib/share';
import { rememberSalon, toggleFavorite, useApp } from '@/lib/store';
import { salonColor } from '@/lib/subscription';
import { colors } from '@/lib/theme';

function Action({ icon, label, onPress, dot }: { icon: IconName; label: string; onPress: () => void; dot?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [{ flex: 1, alignItems: 'center', gap: 6 }, pressed && { opacity: 0.6 }]}>
      <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: colors.field, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={22} color={colors.text} />
        {dot ? <View style={{ position: 'absolute', top: 6, right: 6, width: 10, height: 10, borderRadius: 5, backgroundColor: colors.danger }} /> : null}
      </View>
      <Txt size={13} weight="medium">{label}</Txt>
    </Pressable>
  );
}

export default function SalonPage() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const app = useApp();
  const T = useT();
  const { t } = T;
  const [picked, setPicked] = useState<string[]>([]);
  const [hoursOpen, setHoursOpen] = useState(false);
  const [allReviews, setAllReviews] = useState(false);
  const [shared, setShared] = useState(false);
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
  const active = isSalonActive(salon, today, app.platform.graceDays);
  const services = app.services.filter((s) => s.salonId === salon.id && s.active);
  const team = app.staff.filter((m) => m.salonId === salon.id && m.active);
  const offer = activeOffer(app.offers, salon.id, today);
  const reviews = app.reviews.filter((r) => r.salonId === salon.id);
  const rating = ratingOf(app, salon.id);
  const favorite = app.favorites.includes(salon.code);
  const unread = app.messages.some((m) => m.salonId === salon.id && m.customerId === app.profile.id && m.from === 'salon' && !m.read);
  const weekday = new Date().getDay();
  const todayHours = salon.hours[weekday];
  const openNow = isOpenNow(salon);
  const tint = salonColor(salon);

  const chosen = services.filter((s) => picked.includes(s.id));
  const total = discounted(chosen.reduce((n, s) => n + s.price, 0), offer);
  const canBook = active && team.length > 0;
  const shownReviews = allReviews ? reviews : reviews.slice(0, 2);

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

      <View style={{ backgroundColor: tint, borderRadius: 24, padding: 20, gap: 14 }}>
        <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <View style={{ width: 64, height: 64, borderRadius: 20, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}>
            <Txt weight="black" size={30} color={tint} style={{ lineHeight: 44 }}>{salon.name.replace(/^صالون\s+/, '').replace(/^ال/, '').trim().charAt(0).toUpperCase()}</Txt>
          </View>
          <Row style={{ gap: 6, backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: openNow ? '#5BE49B' : '#FF8A8A' }} />
            <Txt size={13} weight="bold" color="#fff">{t(openNow ? 'openNow' : 'closedNow')}</Txt>
          </Row>
        </Row>
        <View style={{ gap: 2 }}>
          <Txt weight="black" size={26} color="#fff">{salon.name}</Txt>
          <Row style={{ gap: 8, flexWrap: 'wrap' }}>
            <Txt size={14} color="rgba(255,255,255,0.8)">{t(salon.type)}</Txt>
            {rating.count ? (
              <Row style={{ gap: 4 }}>
                <Ionicons name="star" size={14} color="#FFC542" />
                <Txt size={14} weight="bold" color="#fff">{rating.avg.toFixed(1)}</Txt>
                <Txt size={14} color="rgba(255,255,255,0.8)">{`(${t('reviewsCount', { n: rating.count })})`}</Txt>
              </Row>
            ) : null}
          </Row>
        </View>
        {salon.description ? <Txt size={15} color="rgba(255,255,255,0.9)">{salon.description}</Txt> : null}
      </View>

      <Row style={{ alignItems: 'flex-start', gap: 4 }}>
        {salon.phone ? <Action icon="call-outline" label={t('call')} onPress={() => callSalon(salon)} /> : null}
        {salon.phone ? <Action icon="logo-whatsapp" label={t('whatsapp')} onPress={() => whatsappSalon(salon)} /> : null}
        <Action icon="chatbubble-outline" label={t('chat')} dot={unread} onPress={() => router.push(`/chat/${salon.code}`)} />
        {salon.address ? <Action icon="navigate-outline" label={t('directions')} onPress={() => mapSalon(salon)} /> : null}
        <Action
          icon={shared ? 'checkmark' : 'share-outline'}
          label={shared ? t('copied') : t('share')}
          onPress={async () => {
            if (await shareSalon(salon)) {
              setShared(true);
              setTimeout(() => setShared(false), 2000);
            }
          }}
        />
      </Row>

      {active ? null : <Banner tone="warning" text={t('notAccepting')} />}

      {offer ? (
        <Row style={{ backgroundColor: '#FFF4E0', borderRadius: 16, padding: 14, gap: 12 }}>
          <View style={{ backgroundColor: colors.accent, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 }}>
            <Txt weight="black" size={18} color="#fff">{`${offer.percent}%`}</Txt>
          </View>
          <View style={{ flex: 1 }}>
            <Txt weight="bold">{offer.title}</Txt>
            <Txt size={13} color={colors.muted}>{`${t('offerOff', { n: offer.percent })} · ${t('offerUntil', { date: T.dateFull(offer.until) })}`}</Txt>
          </View>
        </Row>
      ) : null}

      <View>
        <H style={{ marginTop: 4 }}>{t('services')}</H>
        {services.length ? (
          services.map((s, i) => {
            const on = picked.includes(s.id);
            const price = discounted(s.price, offer);
            return (
              <Pressable
                key={s.id}
                disabled={!canBook}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                onPress={() => setPicked((p) => (on ? p.filter((x) => x !== s.id) : [...p, s.id]))}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: i === services.length - 1 ? 0 : 1, borderBottomColor: colors.border }}>
                <View style={{ flex: 1 }}>
                  <Txt weight="bold">{s.name}</Txt>
                  <Txt size={14} color={colors.muted}>{t('minutes', { n: s.duration })}</Txt>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Txt weight="bold">{T.money(price, salon.currency)}</Txt>
                  {price !== s.price ? (
                    <Txt size={13} color={colors.muted} style={{ textDecorationLine: 'line-through' }}>{T.money(s.price, salon.currency)}</Txt>
                  ) : null}
                </View>
                {canBook ? <Check on={on} /> : null}
              </Pressable>
            );
          })
        ) : (
          <Empty text={t('noServices')} />
        )}
      </View>

      {team.length ? (
        <View style={{ gap: 10 }}>
          <H style={{ marginTop: 0 }}>{t('team')}</H>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 16 }}>
            {team.map((m) => (
              <View key={m.id} style={{ alignItems: 'center', gap: 6, minWidth: 60 }}>
                <Avatar name={m.name} size={56} />
                <Txt size={14} weight="medium">{m.name}</Txt>
              </View>
            ))}
          </ScrollView>
        </View>
      ) : null}

      <View style={{ backgroundColor: colors.field, borderRadius: 16, paddingHorizontal: 16 }}>
        {salon.address ? (
          <Pressable accessibilityRole="button" onPress={() => mapSalon(salon)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.border }}>
            <Ionicons name="location-outline" size={20} color={colors.muted} />
            <Txt size={15} style={{ flex: 1 }}>{salon.address}</Txt>
          </Pressable>
        ) : null}
        <Pressable accessibilityRole="button" accessibilityLabel={t('hours')} onPress={() => setHoursOpen(!hoursOpen)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 }}>
          <Ionicons name="time-outline" size={20} color={colors.muted} />
          <Txt size={15} style={{ flex: 1 }}>
            {t('todayLabel', { v: todayHours.open ? `${T.time(todayHours.from)} – ${T.time(todayHours.to)}` : t('closed') })}
          </Txt>
          <Ionicons name={hoursOpen ? 'chevron-up' : 'chevron-down'} size={18} color="#C4C4C7" />
        </Pressable>
        {hoursOpen ? (
          <View style={{ gap: 8, paddingBottom: 14 }}>
            {salon.hours.map((h, i) => (
              <Row key={i} style={{ justifyContent: 'space-between' }}>
                <Txt size={15} weight={i === weekday ? 'bold' : 'regular'}>{T.dayName(i)}</Txt>
                <Txt size={15} weight={i === weekday ? 'bold' : 'regular'} color={h.open ? colors.text : colors.muted}>
                  {h.open ? `${T.time(h.from)} – ${T.time(h.to)}` : t('closed')}
                </Txt>
              </Row>
            ))}
          </View>
        ) : null}
      </View>

      <View style={{ gap: 10 }}>
        <H style={{ marginTop: 0 }}>{t('reviews')}</H>
        {reviews.length ? (
          <>
            <Row style={{ gap: 14 }}>
              <Txt weight="black" size={40} style={{ lineHeight: 48 }}>{rating.avg.toFixed(1)}</Txt>
              <View style={{ gap: 2 }}>
                <Stars value={rating.avg} size={18} />
                <Txt size={13} color={colors.muted}>{t('reviewsCount', { n: rating.count })}</Txt>
              </View>
            </Row>
            {shownReviews.map((r) => (
              <View key={r.id} style={{ backgroundColor: colors.field, borderRadius: 16, padding: 14, gap: 6 }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <Row style={{ gap: 8 }}>
                    <Avatar name={r.customerName} size={32} />
                    <Txt weight="bold" size={15}>{r.customerName}</Txt>
                  </Row>
                  <Stars value={r.rating} size={14} />
                </Row>
                {r.comment ? <Txt size={15}>{r.comment}</Txt> : null}
              </View>
            ))}
            {reviews.length > 2 && !allReviews ? (
              <Btn small variant="outline" title={t('showAll', { n: reviews.length })} onPress={() => setAllReviews(true)} />
            ) : null}
          </>
        ) : (
          <Txt size={15} color={colors.muted}>{t('noReviewsYet')}</Txt>
        )}
      </View>
    </Screen>
  );
}
