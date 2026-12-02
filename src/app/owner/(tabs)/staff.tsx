import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { View } from 'react-native';

import { Avatar, Badge, Btn, Card, Empty, Row, Screen, Txt } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useOwnerSalon } from '@/lib/owner';
import { colors } from '@/lib/theme';

export default function OwnerStaff() {
  const { app, salon } = useOwnerSalon();
  const { t, rtl } = useT();
  if (!salon) return null;
  const team = app.staff.filter((m) => m.salonId === salon.id);

  return (
    <Screen footer={<Btn title={t('addStaff')} icon="add" onPress={() => router.push('/owner/member')} />}>
      {team.length ? (
        team.map((m) => (
          <Card key={m.id} onPress={() => router.push({ pathname: '/owner/member', params: { id: m.id } })}>
            <Row style={{ gap: 12 }}>
              <Avatar name={m.name} />
              <View style={{ flex: 1, gap: 2 }}>
                <Txt weight="bold" size={16}>{m.name}</Txt>
                <Txt size={13} color={colors.muted}>{t('servicesCount', { n: m.serviceIds.length })}</Txt>
              </View>
              {m.active ? null : <Badge label={t('inactive')} tone="muted" />}
              <Ionicons name={rtl ? 'chevron-back' : 'chevron-forward'} size={18} color="#B4BFBB" />
            </Row>
          </Card>
        ))
      ) : (
        <Empty icon="people-outline" text={t('noStaff')} />
      )}
    </Screen>
  );
}
