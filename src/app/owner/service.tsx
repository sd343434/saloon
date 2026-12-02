import { Redirect, Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Switch, View } from 'react-native';

import { Btn, Field, P, Row, Screen, confirmAction } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useOwnerSalon } from '@/lib/owner';
import { deleteService, saveService } from '@/lib/store';
import { colors } from '@/lib/theme';

export default function ServiceForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { app, salon } = useOwnerSalon();
  const { t } = useT();
  const existing = app.services.find((s) => s.id === id && s.salonId === salon?.id);
  const [name, setName] = useState(existing?.name ?? '');
  const [price, setPrice] = useState(existing ? String(existing.price) : '');
  const [duration, setDuration] = useState(existing ? String(existing.duration) : '30');
  const [active, setActive] = useState(existing?.active ?? true);
  const [error, setError] = useState(false);
  if (!salon) return <Redirect href="/login" />;

  const save = () => {
    const p = Number(price.replace(',', '.'));
    const d = Math.round(Number(duration));
    if (!name.trim() || !Number.isFinite(p) || p < 0 || price.trim() === '' || !Number.isFinite(d) || d < 5) {
      return setError(true);
    }
    saveService(salon.id, existing?.id, { name: name.trim(), price: p, duration: d, active });
    router.back();
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: t(existing ? 'editService' : 'addService') }} />
      <Field label={t('serviceName')} value={name} onChangeText={setName} />
      <Field label={`${t('price')} (${salon.currency})`} value={price} onChangeText={setPrice} keyboardType="decimal-pad" />
      <Field label={t('durationMin')} value={duration} onChangeText={setDuration} keyboardType="number-pad" />
      <Row style={{ justifyContent: 'space-between' }}>
        <P>{t('active')}</P>
        <Switch value={active} onValueChange={setActive} trackColor={{ true: colors.primary }} />
      </Row>
      {error ? <P style={{ color: colors.danger }}>{t('required')}</P> : null}
      <View style={{ gap: 10 }}>
        <Btn title={t('save')} onPress={save} />
        {existing ? (
          <Btn
            title={t('delete')}
            variant="danger"
            onPress={() =>
              confirmAction(t('delete'), t('deleteConfirm'), t('yes'), t('no'), () => {
                deleteService(existing.id);
                router.back();
              })
            }
          />
        ) : null}
      </View>
    </Screen>
  );
}
