import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Text, View } from 'react-native';

import { Badge, Btn, Card, Empty, P, Row, Screen } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useOwnerSalon } from '@/lib/owner';
import { colors } from '@/lib/theme';

export default function OwnerStaff() {
  const { app, salon } = useOwnerSalon();
  const { t } = useT();
  if (!salon) return null;
  const team = app.staff.filter((m) => m.salonId === salon.id);

  return (
    <Screen footer={<Btn title={t('addStaff')} icon="add" onPress={() => router.push('/owner/member')} />}>
      {team.length ? (
        team.map((m) => (
          <Card key={m.id} onPress={() => router.push({ pathname: '/owner/member', params: { id: m.id } })}>
            <Row>
              <Ionicons name="person-circle-outline" size={34} color={colors.primary} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text }}>{m.name}</Text>
                <P muted>{t('servicesCount', { n: m.serviceIds.length })}</P>
              </View>
              {m.active ? null : <Badge label={t('inactive')} tone="muted" />}
            </Row>
          </Card>
        ))
      ) : (
        <Empty icon="people-outline" text={t('noStaff')} />
      )}
    </Screen>
  );
}
