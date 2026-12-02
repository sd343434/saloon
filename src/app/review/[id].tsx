import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Stars } from '@/components/salon';
import { Btn, Card, Empty, Field, Screen, Txt } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { addReview, useApp } from '@/lib/store';
import { colors } from '@/lib/theme';

export default function ReviewForm() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const app = useApp();
  const T = useT();
  const { t } = T;
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const booking = app.bookings.find((b) => b.id === id && b.customerId === app.profile.id && b.status === 'completed');
  const salon = app.salons.find((s) => s.id === booking?.salonId);
  const done = app.reviews.some((r) => r.bookingId === id);

  if (!booking || !salon || done) {
    return (
      <Screen>
        <Stack.Screen options={{ title: t('rateVisit') }} />
        <Empty icon={done ? 'checkmark-circle-outline' : 'star-outline'} text={t(done ? 'reviewThanks' : 'noBookings')} />
        <Btn title={t('myBookings')} onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <Btn
          title={t('sendReview')}
          disabled={!rating}
          onPress={() => {
            addReview(booking.id, rating, comment);
            router.back();
          }}
        />
      }>
      <Stack.Screen options={{ title: t('rateVisit') }} />
      <Card style={{ alignItems: 'center', gap: 6, paddingVertical: 24 }}>
        <Txt weight="black" size={20} center>{salon.name}</Txt>
        <Txt size={13} color={colors.muted} center>{`${booking.items.map((i) => i.name).join(' + ')} · ${T.date(booking.date)}`}</Txt>
        <View style={{ marginTop: 12 }}>
          <Stars value={rating} size={36} onChange={setRating} />
        </View>
      </Card>
      <Field label={t('comment')} value={comment} onChangeText={setComment} multiline />
    </Screen>
  );
}
