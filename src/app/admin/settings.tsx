import { Redirect, Stack, router } from 'expo-router';
import { useState } from 'react';

import { CurrencyPicker } from '@/components/salon';
import { Btn, Field, Screen, confirmAction } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { logout, resetDemo, setPlatform, useApp } from '@/lib/store';

export default function AdminSettings() {
  const app = useApp();
  const { t } = useT();
  const [fee, setFee] = useState(String(app.platform.monthlyFee));
  const [pin, setPin] = useState(app.platform.adminPin);
  const [currency, setCurrency] = useState(app.platform.currency);
  if (app.session.role !== 'admin') return <Redirect href="/login" />;

  const save = () => {
    const n = Number(fee.replace(',', '.'));
    setPlatform({
      monthlyFee: Number.isFinite(n) && n >= 0 ? n : app.platform.monthlyFee,
      adminPin: pin.trim() || app.platform.adminPin,
      currency,
    });
    router.back();
  };

  return (
    <Screen footer={<Btn title={t('save')} onPress={save} />}>
      <Stack.Screen options={{ title: t('platformSettings') }} />
      <Field label={t('monthlyFee')} value={fee} onChangeText={setFee} keyboardType="decimal-pad" />
      <CurrencyPicker value={currency} onChange={setCurrency} />
      <Field label={t('adminPin')} value={pin} onChangeText={setPin} keyboardType="number-pad" />
      <Btn
        title={t('resetDemo')}
        variant="outline"
        onPress={() =>
          confirmAction(t('resetDemo'), t('resetConfirm'), t('yes'), t('no'), () => {
            router.dismissTo('/');
            resetDemo();
          })
        }
      />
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
