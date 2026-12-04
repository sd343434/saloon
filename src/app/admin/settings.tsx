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
  const [grace, setGrace] = useState(String(app.platform.graceDays));
  const [trial, setTrial] = useState(String(app.platform.trialDays));
  const [supportPhone, setSupportPhone] = useState(app.platform.supportPhone);
  const [payInfo, setPayInfo] = useState(app.platform.payInfo);
  if (app.session.role !== 'admin') return <Redirect href="/login" />;

  const save = () => {
    const n = Number(fee.replace(',', '.'));
    const days = (v: string, fallback: number) => {
      const d = Math.round(Number(v));
      return Number.isFinite(d) && d >= 0 && v.trim() ? d : fallback;
    };
    setPlatform({
      monthlyFee: Number.isFinite(n) && n >= 0 ? n : app.platform.monthlyFee,
      adminPin: pin.trim() || app.platform.adminPin,
      currency,
      graceDays: days(grace, app.platform.graceDays),
      trialDays: days(trial, app.platform.trialDays),
      supportPhone: supportPhone.trim(),
      payInfo: payInfo.trim(),
    });
    router.back();
  };

  return (
    <Screen footer={<Btn title={t('save')} onPress={save} />}>
      <Stack.Screen options={{ title: t('platformSettings') }} />
      <Field label={t('monthlyFee')} value={fee} onChangeText={setFee} keyboardType="decimal-pad" />
      <CurrencyPicker value={currency} onChange={setCurrency} />
      <Field label={t('graceDaysLabel')} value={grace} onChangeText={setGrace} keyboardType="number-pad" />
      <Field label={t('trialDaysLabel')} value={trial} onChangeText={setTrial} keyboardType="number-pad" />
      <Field label={t('supportPhoneLabel')} value={supportPhone} onChangeText={setSupportPhone} keyboardType="phone-pad" />
      <Field label={t('payInfoLabel')} hint={t('payInfoHint')} value={payInfo} onChangeText={setPayInfo} multiline />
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
