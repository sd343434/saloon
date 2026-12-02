import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { BookingCard } from '@/components/BookingCard';
import { Banner, Btn, Chip, Empty, P, Row, Screen, confirmAction } from '@/components/ui';
import { canCustomerCancel, hoursUntil } from '@/lib/booking';
import { useT } from '@/lib/i18n';
import { setBookingStatus, useApp } from '@/lib/store';

export default function MyBookings() {
  const app = useApp();
  const { t } = useT();
  const { sent } = useLocalSearchParams<{ sent?: string }>();
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');

  const mine = app.bookings.filter((b) => b.customerId === app.profile.id);
  const isUpcoming = (b: (typeof mine)[number]) =>
    (b.status === 'pending' || b.status === 'confirmed') && hoursUntil(b) > -b.duration / 60;
  const list = mine
    .filter((b) => isUpcoming(b) === (tab === 'upcoming'))
    .sort((a, b) => {
      const cmp = `${a.date}${String(a.start).padStart(4, '0')}`.localeCompare(`${b.date}${String(b.start).padStart(4, '0')}`);
      return tab === 'upcoming' ? cmp : -cmp;
    });

  return (
    <Screen>
      <Stack.Screen options={{ title: t('myBookings') }} />
      {sent ? <Banner tone="success" icon="checkmark-circle" text={`${t('bookingSent')} — ${t('bookingSentMsg')}`} /> : null}
      <Row>
        <Chip label={t('upcoming')} selected={tab === 'upcoming'} onPress={() => setTab('upcoming')} />
        <Chip label={t('past')} selected={tab === 'past'} onPress={() => setTab('past')} />
      </Row>
      {list.length ? (
        list.map((b) => {
          const salon = app.salons.find((s) => s.id === b.salonId);
          const open = b.status === 'pending' || b.status === 'confirmed';
          return (
            <BookingCard key={b.id} booking={b} title={salon?.name ?? ''} subtitle={salon?.address} currency={salon?.currency ?? ''}>
              {tab === 'upcoming' && open ? (
                canCustomerCancel(b, salon) ? (
                  <Btn
                    small
                    variant="danger"
                    title={t('cancel')}
                    onPress={() =>
                      confirmAction(t('cancel'), t('cancelConfirm'), t('yes'), t('no'), () =>
                        setBookingStatus(b.id, 'cancelled', 'customer'),
                      )
                    }
                  />
                ) : (
                  <P muted>{t('cancelTooLate')}</P>
                )
              ) : salon ? (
                <Btn small variant="outline" title={t('rebook')} onPress={() => router.push(`/s/${salon.code}`)} />
              ) : null}
            </BookingCard>
          );
        })
      ) : (
        <Empty icon="calendar-outline" text={t('noBookings')} />
      )}
    </Screen>
  );
}
