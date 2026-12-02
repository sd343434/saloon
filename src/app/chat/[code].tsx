import { Stack, useLocalSearchParams } from 'expo-router';

import { ChatView } from '@/components/ChatView';
import { Empty, Screen } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useApp } from '@/lib/store';

export default function CustomerChat() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const app = useApp();
  const { t } = useT();
  const salon = app.salons.find((s) => s.code === String(code).toUpperCase());
  if (!salon) {
    return (
      <Screen>
        <Stack.Screen options={{ title: t('chat') }} />
        <Empty icon="storefront-outline" text={t('salonNotFound')} />
      </Screen>
    );
  }
  return (
    <>
      <Stack.Screen options={{ title: salon.name }} />
      <ChatView salonId={salon.id} customerId={app.profile.id} customerName={app.profile.name || t('customer')} me="customer" hint={t('chatHint')} />
    </>
  );
}
