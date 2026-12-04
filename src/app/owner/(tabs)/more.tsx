import { router } from 'expo-router';
import { View } from 'react-native';

import { SubscriptionBadge } from '@/components/salon';
import { Btn, ListRow, Screen } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useOwnerSalon } from '@/lib/owner';
import { logout } from '@/lib/store';

export default function OwnerMore() {
  const { app, salon } = useOwnerSalon();
  const T = useT();
  const { t } = T;
  if (!salon) return null;
  const unread = app.messages.filter((m) => m.salonId === salon.id && m.from === 'customer' && !m.read).length;

  return (
    <Screen>
      <View>
        <ListRow title={t('services')} onPress={() => router.push('/owner/services')} />
        <ListRow title={t('tabStaff')} onPress={() => router.push('/owner/staff')} />
        <ListRow title={t('hours')} onPress={() => router.push('/owner/hours')} />
        <ListRow title={t('qrAndLink')} subtitle={salon.code} onPress={() => router.push('/owner/qr')} />
        <ListRow title={t('messages')} subtitle={unread ? t('newMessages', { n: unread }) : undefined} onPress={() => router.push('/owner/chats')} />
        <ListRow title={t('offers')} onPress={() => router.push('/owner/offers')} />
        <ListRow title={t('salonInfo')} onPress={() => router.push('/owner/details')} />
        <ListRow title={t('subscription')} subtitle={t('paidUntil', { date: T.dateFull(salon.paidUntil) })} trailing={<SubscriptionBadge salon={salon} />} onPress={() => router.push('/owner/subscription')} last />
      </View>
      <Btn
        title={t('logout')}
        variant="danger"
        onPress={() => {
          router.dismissTo('/');
          logout();
        }}
      />
    </Screen>
  );
}
