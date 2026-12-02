import { Redirect, Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { CurrencyPicker, SubscriptionBadge } from '@/components/salon';
import { Banner, Btn, Card, Chip, Field, H, P, Row, Screen, confirmAction } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { deleteSalon, recordPayment, saveSalon, updateSalon, useApp } from '@/lib/store';
import { colors } from '@/lib/theme';
import type { SalonType } from '@/lib/types';

export default function AdminSalon() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const app = useApp();
  const T = useT();
  const { t } = T;
  const salon = app.salons.find((s) => s.id === id);
  const [name, setName] = useState(salon?.name ?? '');
  const [type, setType] = useState<SalonType>(salon?.type ?? 'men');
  const [code, setCode] = useState(salon?.code ?? '');
  const [ownerPhone, setOwnerPhone] = useState(salon?.ownerPhone ?? '');
  const [ownerPin, setOwnerPin] = useState(salon?.ownerPin ?? '');
  const [currency, setCurrency] = useState(salon?.currency ?? app.platform.currency);
  const [error, setError] = useState<'required' | 'codeTaken' | 'phoneTaken' | null>(null);
  const [note, setNote] = useState<'saved' | 'paymentRecorded' | null>(null);
  if (app.session.role !== 'admin') return <Redirect href="/login" />;

  const flash = (n: 'saved' | 'paymentRecorded') => {
    setNote(n);
    setTimeout(() => setNote(null), 2500);
  };

  const save = () => {
    if (!name.trim() || !ownerPhone.trim() || ownerPin.trim().length < 4) return setError('required');
    const result = saveSalon(salon?.id, { name, type, code, ownerPhone, ownerPin, currency });
    if ('error' in result) return setError(result.error);
    setError(null);
    if (salon) flash('saved');
    else router.replace({ pathname: '/admin/salon', params: { id: result.id } });
  };

  const payments = app.payments.filter((p) => p.salonId === salon?.id);

  return (
    <Screen>
      <Stack.Screen options={{ title: t(salon ? 'editSalon' : 'addSalon') }} />

      {salon ? (
        <Card>
          <Row style={{ justifyContent: 'space-between' }}>
            <H>{t('subscription')}</H>
            <SubscriptionBadge salon={salon} />
          </Row>
          <P muted>{t('paidUntil', { date: T.dateFull(salon.paidUntil) })}</P>
          <Btn
            title={t('recordPayment', { amount: T.money(app.platform.monthlyFee, app.platform.currency) })}
            icon="cash-outline"
            variant="success"
            onPress={() => {
              recordPayment(salon.id);
              flash('paymentRecorded');
            }}
          />
          <Btn
            title={t(salon.suspended ? 'resume' : 'suspend')}
            variant={salon.suspended ? 'outline' : 'danger'}
            icon={salon.suspended ? 'play-outline' : 'pause-outline'}
            onPress={() => updateSalon(salon.id, { suspended: !salon.suspended })}
          />
        </Card>
      ) : null}
      {note ? <Banner tone="success" icon="checkmark-circle" text={t(note)} /> : null}

      <Field label={t('salonName')} value={name} onChangeText={setName} />
      <View style={{ gap: 8 }}>
        <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>{t('salonType')}</Text>
        <Row>
          {(['men', 'women'] as SalonType[]).map((ty) => (
            <Chip key={ty} label={t(ty)} selected={type === ty} onPress={() => setType(ty)} />
          ))}
        </Row>
      </View>
      <Field label={t('codeOptional')} value={code} onChangeText={(v) => setCode(v.replace(/[^A-Za-z0-9]/g, ''))} autoCapitalize="characters" autoCorrect={false} />
      <Field label={t('ownerPhone')} value={ownerPhone} onChangeText={setOwnerPhone} keyboardType="phone-pad" />
      <Field label={t('pin')} value={ownerPin} onChangeText={setOwnerPin} keyboardType="number-pad" />
      <CurrencyPicker value={currency} onChange={setCurrency} />
      {error ? <P style={{ color: colors.danger }}>{t(error)}</P> : null}
      <Btn title={t('save')} onPress={save} />

      {salon ? (
        <>
          <H>{t('payments')}</H>
          {payments.length ? (
            <Card style={{ gap: 6 }}>
              {payments.map((p) => (
                <Row key={p.id} style={{ justifyContent: 'space-between' }}>
                  <P>{T.dateFull(p.date)}</P>
                  <P style={{ fontWeight: '700' }}>{T.money(p.amount, p.currency)}</P>
                </Row>
              ))}
            </Card>
          ) : (
            <P muted>{t('noPayments')}</P>
          )}
          <Btn
            title={t('deleteSalon')}
            variant="danger"
            icon="trash-outline"
            onPress={() =>
              confirmAction(t('deleteSalon'), t('deleteConfirm'), t('yes'), t('no'), () => {
                router.back();
                deleteSalon(salon.id);
              })
            }
          />
        </>
      ) : null}
    </Screen>
  );
}
