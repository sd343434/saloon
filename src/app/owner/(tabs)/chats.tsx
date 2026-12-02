import { router } from 'expo-router';
import { View } from 'react-native';

import { Avatar, Card, Empty, Row, Screen, Txt } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useOwnerSalon } from '@/lib/owner';
import { colors } from '@/lib/theme';
import type { Message } from '@/lib/types';

export default function OwnerChats() {
  const { app, salon } = useOwnerSalon();
  const { t } = useT();
  if (!salon) return null;

  // Latest message and unread count per customer, newest conversation first.
  const threads = new Map<string, { last: Message; unread: number }>();
  for (const m of app.messages) {
    if (m.salonId !== salon.id) continue;
    const prev = threads.get(m.customerId);
    threads.set(m.customerId, { last: m, unread: (prev?.unread ?? 0) + (m.from === 'customer' && !m.read ? 1 : 0) });
  }
  const list = [...threads.values()].sort((a, b) => b.last.at.localeCompare(a.last.at));

  return (
    <Screen>
      {list.length ? (
        list.map(({ last, unread }) => (
          <Card key={last.customerId} onPress={() => router.push({ pathname: '/owner/chat', params: { customerId: last.customerId } })}>
            <Row style={{ gap: 12 }}>
              <Avatar name={last.customerName} />
              <View style={{ flex: 1 }}>
                <Txt weight="bold" size={16}>{last.customerName}</Txt>
                <Txt size={13} color={colors.muted} numberOfLines={1}>{last.from === 'salon' ? `${t('you')}: ${last.text}` : last.text}</Txt>
              </View>
              {unread ? (
                <View style={{ minWidth: 24, height: 24, borderRadius: 12, paddingHorizontal: 6, backgroundColor: colors.danger, alignItems: 'center', justifyContent: 'center' }}>
                  <Txt weight="bold" size={12} color="#fff" style={{ lineHeight: 16 }}>{unread}</Txt>
                </View>
              ) : null}
            </Row>
          </Card>
        ))
      ) : (
        <Empty icon="chatbubbles-outline" text={t('noMessages')} />
      )}
    </Screen>
  );
}
