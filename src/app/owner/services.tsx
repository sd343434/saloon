import { Redirect, Stack, router } from 'expo-router';
import { View } from 'react-native';

import { Badge, Btn, Empty, ListRow, Screen } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useOwnerSalon } from '@/lib/owner';

export default function OwnerServices() {
  const { app, salon } = useOwnerSalon();
  const T = useT();
  const { t } = T;
  if (!salon) return <Redirect href="/login" />;
  const services = app.services.filter((s) => s.salonId === salon.id);

  return (
    <Screen footer={<Btn title={t('addService')} onPress={() => router.push('/owner/service')} />}>
      <Stack.Screen options={{ title: t('services') }} />
      <View>
        {services.length ? (
          services.map((s, i) => (
            <ListRow
              key={s.id}
              title={s.name}
              subtitle={`${t('minutes', { n: s.duration })} · ${T.money(s.price, salon.currency)}`}
              trailing={s.active ? undefined : <Badge label={t('inactive')} tone="muted" />}
              onPress={() => router.push({ pathname: '/owner/service', params: { id: s.id } })}
              last={i === services.length - 1}
            />
          ))
        ) : (
          <Empty text={t('noServices')} />
        )}
      </View>
    </Screen>
  );
}
