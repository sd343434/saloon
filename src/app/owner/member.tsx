import { Redirect, Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Switch, View } from 'react-native';

import { Btn, Chip, Field, H, P, Row, Screen, confirmAction } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useOwnerSalon } from '@/lib/owner';
import { deleteStaff, saveStaff } from '@/lib/store';
import { colors } from '@/lib/theme';

export default function MemberForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { app, salon } = useOwnerSalon();
  const { t } = useT();
  const existing = app.staff.find((m) => m.id === id && m.salonId === salon?.id);
  const services = app.services.filter((s) => s.salonId === salon?.id);
  const [name, setName] = useState(existing?.name ?? '');
  // A new staff member offers everything by default; owners untick what does not apply.
  const [serviceIds, setServiceIds] = useState<string[]>(existing?.serviceIds ?? services.map((s) => s.id));
  const [active, setActive] = useState(existing?.active ?? true);
  const [error, setError] = useState(false);
  if (!salon) return <Redirect href="/login" />;

  const save = () => {
    if (!name.trim()) return setError(true);
    saveStaff(salon.id, existing?.id, { name: name.trim(), serviceIds, active });
    router.back();
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: t(existing ? 'editStaff' : 'addStaff') }} />
      <Field label={t('staffName')} value={name} onChangeText={setName} />
      <H>{t('staffServices')}</H>
      <Row style={{ flexWrap: 'wrap' }}>
        {services.map((s) => (
          <Chip
            key={s.id}
            label={s.name}
            selected={serviceIds.includes(s.id)}
            onPress={() => setServiceIds((p) => (p.includes(s.id) ? p.filter((x) => x !== s.id) : [...p, s.id]))}
          />
        ))}
      </Row>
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
                deleteStaff(existing.id);
                router.back();
              })
            }
          />
        ) : null}
      </View>
    </Screen>
  );
}
