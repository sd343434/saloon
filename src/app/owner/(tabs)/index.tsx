import { useState } from 'react';
import { View } from 'react-native';

import { BookingCard } from '@/components/BookingCard';
import { DayStrip } from '@/components/DayStrip';
import { Banner, Btn, Empty, Screen, Txt, confirmAction } from '@/components/ui';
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
  const pending = all.filter((b) => b.status === 'pending' && b.date >= today).length;
  const list = all.filter((b) => b.date === date).sort((a, b) => a.start - b.start);
  const kept = list.filter((b) => b.status !== 'cancelled');
  const banner = salon.suspended ? t('subSuspendedOwner') : salon.paidUntil < today ? t('subExpiredOwner') : null;

  return (
    <Screen>
      {banner ? <Banner tone="danger" text={banner} /> : null}
      {pending ? <Banner tone="warning" text={t('pendingCount', { n: pending })} /> : null}

      <DayStrip days={Array.from({ length: 15 }, (_, i) => addDays(today, i - 1))} value={date} onChange={setDate} />
      <View>
        <Txt weight="bold" size={18}>{T.date(date)}</Txt>
        {kept.length ? (
          <Txt size={14} color={colors.muted}>
            {t('daySummary', { n: kept.length, amount: T.money(kept.reduce((n, b) => n + b.total, 0), salon.currency) })}
          </Txt>
        ) : null}
      </View>

      <View>
        {list.length ? (
          list.map((b) => (
            <BookingCard key={b.id} booking={b} title={`${b.customerName} · \u200E${b.customerPhone}\u200E`} currency={salon.currency}>
              {b.status === 'pending' ? <Btn small title={t('accept')} onPress={() => setBookingStatus(b.id, 'confirmed')} /> : null}
              {b.status === 'confirmed' ? <Btn small title={t('complete')} onPress={() => setBookingStatus(b.id, 'completed')} /> : null}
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
          <Empty text={t('noBookingsDay')} />
        )}
      </View>
    </Screen>
  );
}
