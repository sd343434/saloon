import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { BookingCard } from '@/components/BookingCard';
import { Banner, Btn, Empty, P, Screen, confirmAction } from '@/components/ui';
import { addDays, parseDate, todayStr } from '@/lib/dates';
import { useT } from '@/lib/i18n';
import { useOwnerSalon } from '@/lib/owner';
import { setBookingStatus } from '@/lib/store';
import { colors } from '@/lib/theme';

export default function OwnerBookings() {
  const { app, salon } = useOwnerSalon();
  const T = useT();
  const { t } = T;
  const today = todayStr();
  const [date, setDate] = useState(today);
  if (!salon) return null;

  const all = app.bookings.filter((b) => b.salonId === salon.id);
  const pending = all.filter((b) => b.status === 'pending' && b.date >= today);
  const list = all.filter((b) => b.date === date).sort((a, b) => a.start - b.start);
  const days = Array.from({ length: 15 }, (_, i) => addDays(today, i - 1));

  const banner = salon.suspended ? t('subSuspendedOwner') : salon.paidUntil < today ? t('subExpiredOwner') : null;

  return (
    <Screen>
      {banner ? <Banner tone="danger" text={banner} /> : null}
      {pending.length ? <Banner tone="warning" icon="notifications" text={t('pendingCount', { n: pending.length })} /> : null}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {days.map((d) => {
          const on = d === date;
          const dt = parseDate(d);
          const hasPending = pending.some((b) => b.date === d);
          return (
            <Pressable
              key={d}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => setDate(d)}
              style={{
                width: 64, paddingVertical: 10, borderRadius: 14, alignItems: 'center', gap: 2, borderWidth: 1,
                borderColor: on ? colors.primary : colors.border, backgroundColor: on ? colors.primary : colors.card,
              }}>
              <Text style={{ fontSize: 12, color: on ? '#fff' : colors.muted }}>{d === today ? t('today') : T.dayShort(dt.getDay())}</Text>
              <Text style={{ fontSize: 20, fontWeight: '800', color: on ? '#fff' : colors.text }}>{dt.getDate()}</Text>
              <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: hasPending ? colors.accent : 'transparent' }} />
            </Pressable>
          );
        })}
      </ScrollView>
      <P muted>{T.date(date)}</P>

      {list.length ? (
        list.map((b) => (
          <BookingCard key={b.id} booking={b} title={b.customerName} subtitle={b.customerPhone} currency={salon.currency}>
            {b.status === 'pending' ? (
              <Btn small variant="success" icon="checkmark" title={t('accept')} onPress={() => setBookingStatus(b.id, 'confirmed')} />
            ) : null}
            {b.status === 'confirmed' ? (
              <Btn small icon="checkmark-done" title={t('complete')} onPress={() => setBookingStatus(b.id, 'completed')} />
            ) : null}
            {b.status === 'pending' || b.status === 'confirmed' ? (
              <Btn
                small
                variant="danger"
                title={t('reject')}
                onPress={() =>
                  confirmAction(t('reject'), t('rejectConfirm'), t('yes'), t('no'), () => setBookingStatus(b.id, 'cancelled', 'salon'))
                }
              />
            ) : null}
          </BookingCard>
        ))
      ) : (
        <Empty icon="calendar-outline" text={t('noBookingsDay')} />
      )}
    </Screen>
  );
}
