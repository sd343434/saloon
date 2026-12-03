import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { BookingCard } from '@/components/BookingCard';
import { Stars } from '@/components/salon';
import { Banner, Btn, Empty, Screen, Segmented, Txt, confirmAction } from '@/components/ui';
import { canCustomerCancel, hoursUntil } from '@/lib/booking';
import { useT } from '@/lib/i18n';
import { setBookingStatus, useApp } from '@/lib/store';
import { colors } from '@/lib/theme';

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
      {sent ? <Banner tone="success" text={`${t('bookingSent')}. ${t('bookingSentMsg')}`} /> : null}
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: 'upcoming', label: t('upcoming') },
          { value: 'past', label: t('past') },
        ]}
      />
      <View>
        {list.length ? (
          list.map((b) => {
            const salon = app.salons.find((s) => s.id === b.salonId);
            const review = app.reviews.find((r) => r.bookingId === b.id);
            return (
              <BookingCard key={b.id} booking={b} title={salon?.name ?? ''} currency={salon?.currency ?? ''}>
                {tab === 'upcoming' ? (
                  canCustomerCancel(b, salon) ? (
                    <Btn small variant="danger" title={t('cancel')} onPress={() => confirmAction(t('cancel'), t('cancelConfirm'), t('yes'), t('no'), () => setBookingStatus(b.id, 'cancelled', 'customer'))} />
                  ) : (
                    <Txt size={14} color={colors.muted}>{t('cancelTooLate')}</Txt>
                  )
                ) : salon ? (
                  <>
                    <Btn small variant="outline" title={t('rebook')} onPress={() => router.push(`/s/${salon.code}`)} />
                    {b.status !== 'completed' ? null : review ? (
                      <Stars value={review.rating} />
                    ) : (
                      <Btn small variant="outline" title={t('rateVisit')} onPress={() => router.push(`/review/${b.id}`)} />
                    )}
                  </>
                ) : null}
              </BookingCard>
            );
          })
        ) : (
          <Empty text={t('noBookings')} />
        )}
      </View>
    </Screen>
  );
}
