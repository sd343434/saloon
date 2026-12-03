import { Stack, router } from 'expo-router';
import { useState } from 'react';

import { Btn, Field, Screen, Segmented, Txt } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { loginAdmin, loginOwner } from '@/lib/store';
import { colors } from '@/lib/theme';

export default function Login() {
  const { t } = useT();
  const [mode, setMode] = useState<'owner' | 'admin'>('owner');
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const submit = () => {
    const ok = mode === 'owner' ? loginOwner(phone, pin) : loginAdmin(pin);
    if (!ok) return setError(true);
    router.dismissTo('/');
    router.push(mode === 'owner' ? '/owner' : '/admin');
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: t('login') }} />
      <Segmented
        value={mode}
        onChange={(m) => {
          setMode(m);
          setError(false);
        }}
        options={[
          { value: 'owner', label: t('ownerLogin') },
          { value: 'admin', label: t('adminLogin') },
        ]}
      />
      {mode === 'owner' ? (
        <Field label={t('ownerPhone')} value={phone} onChangeText={(v) => { setPhone(v); setError(false); }} keyboardType="phone-pad" />
      ) : null}
      <Field label={t('pin')} value={pin} onChangeText={(v) => { setPin(v); setError(false); }} keyboardType="number-pad" secureTextEntry onSubmitEditing={submit} />
      {error ? <Txt size={14} color={colors.danger}>{t('wrongLogin')}</Txt> : null}
      <Btn title={t('login')} onPress={submit} disabled={!pin || (mode === 'owner' && !phone)} />
      <Txt size={13} color={colors.muted} center>{t('demoHint')}</Txt>
    </Screen>
  );
}
