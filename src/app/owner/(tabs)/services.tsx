import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Badge, Btn, Card, Empty, P, Row, Screen } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useOwnerSalon } from '@/lib/owner';
import { colors } from '@/lib/theme';

export default function OwnerServices() {
  const { app, salon } = useOwnerSalon();
  const T = useT();
  const { t } = T;
  if (!salon) return null;
  const services = app.services.filter((s) => s.salonId === salon.id);

  return (
    <Screen footer={<Btn title={t('addService')} icon="add" onPress={() => router.push('/owner/service')} />}>
      {services.length ? (
        services.map((s) => (
          <Card key={s.id} onPress={() => router.push({ pathname: '/owner/service', params: { id: s.id } })}>
            <Row>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text }}>{s.name}</Text>
                <P muted>{t('minutes', { n: s.duration })}</P>
              </View>
              {s.active ? null : <Badge label={t('inactive')} tone="muted" />}
              <Text style={{ fontWeight: '800', color: colors.primary }}>{T.money(s.price, salon.currency)}</Text>
            </Row>
          </Card>
        ))
      ) : (
        <Empty icon="cut-outline" text={t('noServices')} />
      )}
    </Screen>
  );
}
