import { Redirect, Stack, router } from 'expo-router';
import { View } from 'react-native';

import { Avatar, Badge, Btn, Empty, ListRow, Screen } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useOwnerSalon } from '@/lib/owner';

export default function OwnerStaff() {
  const { app, salon } = useOwnerSalon();
  const { t } = useT();
  if (!salon) return <Redirect href="/login" />;
  const team = app.staff.filter((m) => m.salonId === salon.id);

  return (
    <Screen footer={<Btn title={t('addStaff')} onPress={() => router.push('/owner/member')} />}>
      <Stack.Screen options={{ title: t('tabStaff') }} />
      <View>
        {team.length ? (
          team.map((m, i) => (
            <ListRow
              key={m.id}
              leading={<Avatar name={m.name} />}
              title={m.name}
              subtitle={t('servicesCount', { n: m.serviceIds.length })}
              trailing={m.active ? undefined : <Badge label={t('inactive')} tone="muted" />}
              onPress={() => router.push({ pathname: '/owner/member', params: { id: m.id } })}
              last={i === team.length - 1}
            />
          ))
        ) : (
          <Empty text={t('noStaff')} />
        )}
      </View>
    </Screen>
  );
}
