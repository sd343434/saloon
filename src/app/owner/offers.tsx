import { Redirect, Stack, router } from 'expo-router';
import { View } from 'react-native';

import { Badge, Btn, Empty, ListRow, Screen } from '@/components/ui';
import { todayStr } from '@/lib/dates';
import { useT } from '@/lib/i18n';
import { useOwnerSalon } from '@/lib/owner';

export default function OwnerOffers() {
  const { app, salon } = useOwnerSalon();
  const T = useT();
  const { t } = T;
  if (!salon) return <Redirect href="/login" />;
  const offers = app.offers.filter((o) => o.salonId === salon.id);
  const today = todayStr();

  return (
    <Screen footer={<Btn title={t('addOffer')} onPress={() => router.push('/owner/offer')} />}>
      <Stack.Screen options={{ title: t('offers') }} />
      <View>
        {offers.length ? (
          offers.map((o, i) => {
            const live = o.active && o.until >= today;
            return (
              <ListRow
                key={o.id}
                title={o.title}
                subtitle={`${t('offerOff', { n: o.percent })} · ${t('offerUntil', { date: T.dateFull(o.until) })}`}
                trailing={<Badge label={live ? t('active') : o.until < today ? t('offerEnded') : t('inactive')} tone={live ? 'success' : 'muted'} />}
                onPress={() => router.push({ pathname: '/owner/offer', params: { id: o.id } })}
                last={i === offers.length - 1}
              />
            );
          })
        ) : (
          <Empty text={t('noOffers')} />
        )}
      </View>
    </Screen>
  );
}
