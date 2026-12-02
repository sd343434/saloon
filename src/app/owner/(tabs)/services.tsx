import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { View } from 'react-native';

import { Badge, Btn, Card, Empty, IconTile, Row, Screen, Txt } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useOwnerSalon } from '@/lib/owner';
import { colors } from '@/lib/theme';

export default function OwnerServices() {
  const { app, salon } = useOwnerSalon();
  const T = useT();
  const { t, rtl } = T;
  if (!salon) return null;
  const services = app.services.filter((s) => s.salonId === salon.id);

  return (
    <Screen footer={<Btn title={t('addService')} icon="add" onPress={() => router.push('/owner/service')} />}>
      {services.length ? (
        services.map((s) => (
          <Card key={s.id} onPress={() => router.push({ pathname: '/owner/service', params: { id: s.id } })}>
            <Row style={{ gap: 12 }}>
              <IconTile icon="cut" />
              <View style={{ flex: 1, gap: 2 }}>
                <Txt weight="bold" size={16}>{s.name}</Txt>
                <Txt size={13} color={colors.muted}>{t('minutes', { n: s.duration })}</Txt>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 4 }}>
                <Txt weight="black" size={16} color={colors.primary}>{T.money(s.price, salon.currency)}</Txt>
                {s.active ? null : <Badge label={t('inactive')} tone="muted" />}
              </View>
              <Ionicons name={rtl ? 'chevron-back' : 'chevron-forward'} size={18} color="#B4BFBB" />
            </Row>
          </Card>
        ))
      ) : (
        <Empty icon="cut-outline" text={t('noServices')} />
      )}
    </Screen>
  );
}
