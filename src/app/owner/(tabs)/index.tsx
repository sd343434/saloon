import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { BookingCard } from '@/components/BookingCard';
import { DayStrip } from '@/components/DayStrip';
import { useSub } from '@/components/salon';
import { Banner, Btn, Empty, Screen, Txt, confirmAction } from '@/components/ui';
import { addDays, todayStr } from '@/lib/dates';
import { useT } from '@/lib/i18n';
import { useOwnerSalon } from '@/lib/owner';
import { setBookingStatus } from '@/lib/store';
import { colors } from '@/lib/theme';

export default function OwnerBookings() {
  const { salon } = useOwnerSalon();
  if (!salon) return null;
  return <Bookings />;
}

function Bookings() {
  const { app, salon: owned } = useOwnerSalon();
  const salon = owned!;
  const T = useT();
  const { t } = T;
  const today = todayStr();
  const [date, setDate] = useState(today);
  const sub = useSub(salon);

  const all = app.bookings.filter((b) => b.salonId === salon.id);
  const pending = all.filter((b) => b.status === 'pending' && b.date >= today).length;
  const list = all.filter((b) => b.date === date).sort((a, b) => a.start - b.start);
  const kept = list.filter((b) => b.status !== 'cancelled');
  const banner = {
    trial: null, active: null,
    expiring: sub.daysLeft > 0 ? `${t('expiringSoon', { n: sub.daysLeft })} — ${t('renewWhatsapp')}` : t('subExpiringMsg'),
    grace: `${t('subGrace')}: ${sub.graceLeft > 0 ? t('graceLeft', { n: sub.graceLeft }) : t('graceLastDay')}`,
    expired: t('subExpiredOwner'), suspended: t('subSuspendedOwner'),
  }[sub.state];

  return (
    <Screen>
      {banner ? (
        <Pressable accessibilityRole="button" onPress={() => router.push('/owner/subscription')}>
          <Banner tone={sub.state === 'expiring' ? 'warning' : 'danger'} text={banner} />
        </Pressable>
      ) : null}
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
