import { useState } from 'react';
import { View } from 'react-native';

import { BookingCard } from '@/components/BookingCard';
import { DayStrip } from '@/components/DayStrip';
import { Banner, Btn, Empty, Row, Screen, Txt, confirmAction } from '@/components/ui';
import { addDays, todayStr } from '@/lib/dates';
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
  const todays = all.filter((b) => b.date === today && b.status !== 'cancelled');
  const revenue = todays.reduce((n, b) => n + b.total, 0);
  const days = Array.from({ length: 15 }, (_, i) => addDays(today, i - 1));
  const banner = salon.suspended ? t('subSuspendedOwner') : salon.paidUntil < today ? t('subExpiredOwner') : null;

  const stats: { label: string; value: string; dark?: boolean }[] = [
    { label: t('todayCount'), value: String(todays.length), dark: true },
    { label: t('pendingShort'), value: String(pending.length) },
    { label: t('revenueToday'), value: T.money(revenue, salon.currency) },
  ];

  return (
    <Screen>
      {banner ? <Banner tone="danger" text={banner} /> : null}

      <Row style={{ gap: 10, alignItems: 'stretch' }}>
        {stats.map((s) => (
          <View
            key={s.label}
            style={{
              flex: 1, borderRadius: 18, padding: 14, gap: 4, borderWidth: 1,
              backgroundColor: s.dark ? colors.primary : colors.card, borderColor: s.dark ? colors.primary : colors.border,
            }}>
            <Txt weight="black" size={20} color={s.dark ? '#fff' : colors.text} numberOfLines={1} adjustsFontSizeToFit>{s.value}</Txt>
            <Txt size={12} color={s.dark ? 'rgba(255,255,255,0.75)' : colors.muted}>{s.label}</Txt>
          </View>
        ))}
      </Row>

      <DayStrip days={days} value={date} onChange={setDate} dots={pending.map((b) => b.date)} />
      <Txt weight="bold" size={15}>{T.date(date)}</Txt>

      {list.length ? (
        list.map((b) => (
          <BookingCard key={b.id} booking={b} title={b.customerName} subtitle={b.customerPhone} currency={salon.currency}>
            {b.status === 'pending' ? (
              <Btn small variant="success" icon="checkmark" title={t('accept')} onPress={() => setBookingStatus(b.id, 'confirmed')} style={{ flex: 1 }} />
            ) : null}
            {b.status === 'confirmed' ? (
              <Btn small icon="checkmark-done" title={t('complete')} onPress={() => setBookingStatus(b.id, 'completed')} style={{ flex: 1 }} />
            ) : null}
            {b.status === 'pending' || b.status === 'confirmed' ? (
              <Btn
                small
                variant="danger"
                title={t('reject')}
                style={{ flex: 1 }}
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
