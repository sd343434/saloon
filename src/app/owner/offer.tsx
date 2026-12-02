import { Redirect, Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Switch, View } from 'react-native';

import { Btn, Field, P, Row, Screen, confirmAction } from '@/components/ui';
import { addDays, daysBetween, todayStr } from '@/lib/dates';
import { useT } from '@/lib/i18n';
import { useOwnerSalon } from '@/lib/owner';
import { deleteOffer, saveOffer } from '@/lib/store';
import { colors } from '@/lib/theme';

export default function OfferForm() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { app, salon } = useOwnerSalon();
  const T = useT();
  const { t } = T;
  const today = todayStr();
  const existing = app.offers.find((o) => o.id === id && o.salonId === salon?.id);
  const [title, setTitle] = useState(existing?.title ?? '');
  const [percent, setPercent] = useState(existing ? String(existing.percent) : '10');
  const [days, setDays] = useState(String(existing ? Math.max(0, daysBetween(today, existing.until)) : 7));
  const [active, setActive] = useState(existing?.active ?? true);
  const [error, setError] = useState(false);
  if (!salon) return <Redirect href="/login" />;

  const d = Math.round(Number(days));
  const validDays = Number.isFinite(d) && d >= 0 && d <= 365 && days.trim() !== '';

  const save = () => {
    const p = Math.round(Number(percent));
    if (!title.trim() || !Number.isFinite(p) || p < 1 || p > 90 || !validDays) return setError(true);
    saveOffer(salon.id, existing?.id, { title: title.trim(), percent: p, until: addDays(today, d), active });
    router.back();
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: t(existing ? 'editOffer' : 'addOffer') }} />
      <Field label={t('offerTitle')} value={title} onChangeText={setTitle} />
      <Field label={t('offerPercent')} value={percent} onChangeText={setPercent} keyboardType="number-pad" />
      <Field
        label={t('offerDays')}
        hint={validDays ? t('offerUntil', { date: T.dateFull(addDays(today, d)) }) : undefined}
        value={days}
        onChangeText={setDays}
        keyboardType="number-pad"
      />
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
                deleteOffer(existing.id);
                router.back();
              })
            }
          />
        ) : null}
      </View>
    </Screen>
  );
}
