import { Stack, router } from 'expo-router';

import { Btn, Empty, Screen } from '@/components/ui';
import { useT } from '@/lib/i18n';

export default function NotFound() {
  const { t } = useT();
  return (
    <Screen>
      <Stack.Screen options={{ title: t('notFoundTitle') }} />
      <Empty icon="help-circle-outline" text={t('notFoundTitle')} />
      <Btn title={t('home')} onPress={() => router.replace('/')} />
    </Screen>
  );
}
