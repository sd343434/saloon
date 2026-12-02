import { Stack, router } from 'expo-router';
import { useState } from 'react';

import { Banner, Btn, Field, IconTile, P, Screen, Segmented, Txt } from '@/components/ui';
import { View } from 'react-native';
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
      <View style={{ alignItems: 'center', gap: 10, paddingVertical: 12 }}>
        <IconTile icon="key" size={72} />
        <Txt weight="black" size={22}>{t('staffLogin')}</Txt>
      </View>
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
        <Field icon="call-outline" label={t('ownerPhone')} value={phone} onChangeText={(v) => { setPhone(v); setError(false); }} keyboardType="phone-pad" />
      ) : null}
      <Field
        icon="lock-closed-outline"
        label={t('pin')}
        value={pin}
        onChangeText={(v) => { setPin(v); setError(false); }}
        keyboardType="number-pad"
        secureTextEntry
        onSubmitEditing={submit}
      />
      {error ? <P style={{ color: colors.danger }}>{t('wrongLogin')}</P> : null}
      <Btn title={t('login')} onPress={submit} disabled={!pin || (mode === 'owner' && !phone)} />
      <Banner tone="info" icon="information-circle" text={t('demoHint')} />
    </Screen>
  );
}
