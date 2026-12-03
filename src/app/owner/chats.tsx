import { Redirect, Stack, router } from 'expo-router';
import { View } from 'react-native';

import { Avatar, Badge, Empty, ListRow, Screen } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useOwnerSalon } from '@/lib/owner';
import type { Message } from '@/lib/types';

export default function OwnerChats() {
  const { app, salon } = useOwnerSalon();
  const { t } = useT();
  if (!salon) return <Redirect href="/login" />;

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
      <Stack.Screen options={{ title: t('messages') }} />
      <View>
        {list.length ? (
          list.map(({ last, unread }, i) => (
            <ListRow
              key={last.customerId}
              leading={<Avatar name={last.customerName} />}
              title={last.customerName}
              subtitle={last.from === 'salon' ? `${t('you')}: ${last.text}` : last.text}
              trailing={unread ? <Badge label={String(unread)} tone="danger" /> : undefined}
              onPress={() => router.push({ pathname: '/owner/chat', params: { customerId: last.customerId } })}
              last={i === list.length - 1}
            />
          ))
        ) : (
          <Empty text={t('noMessages')} />
        )}
      </View>
    </Screen>
  );
}
