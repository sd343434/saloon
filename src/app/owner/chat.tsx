import { Redirect, Stack, useLocalSearchParams } from 'expo-router';

import { ChatView } from '@/components/ChatView';
import { useT } from '@/lib/i18n';
import { useOwnerSalon } from '@/lib/owner';

export default function OwnerChat() {
  const { customerId } = useLocalSearchParams<{ customerId: string }>();
  const { app, salon } = useOwnerSalon();
  const { t } = useT();
  if (!salon) return <Redirect href="/login" />;
  const name = app.messages.find((m) => m.salonId === salon.id && m.customerId === customerId)?.customerName ?? t('customer');
  return (
    <>
      <Stack.Screen options={{ title: name }} />
      <ChatView salonId={salon.id} customerId={String(customerId)} customerName={name} me="salon" />
    </>
  );
}
