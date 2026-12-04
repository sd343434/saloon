import { Redirect, Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { CurrencyPicker, SubscriptionCard, usePlanLabel } from '@/components/salon';
import { Banner, Btn, Card, Chip, Field, H, P, Row, Screen, Txt, confirmAction } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { whatsappTo } from '@/lib/share';
import { deleteSalon, extendSubscription, recordPayment, saveSalon, updateSalon, useApp } from '@/lib/store';
import { PLAN_MONTHS } from '@/lib/subscription';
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
  const plan = usePlanLabel();
  const [months, setMonths] = useState<number>(salon?.renewRequest?.months ?? 1);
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
        <>
          <SubscriptionCard salon={salon} />
          {salon.renewRequest ? (
            <Banner tone="warning" text={`${t('renewRequested', { plan: plan(salon.renewRequest.months) })} · ${T.dateFull(salon.renewRequest.date)}`} />
          ) : null}
          <Row style={{ flexWrap: 'wrap', gap: 8 }}>
            {PLAN_MONTHS.map((m) => (
              <Chip key={m} label={plan(m)} selected={months === m} onPress={() => setMonths(m)} />
            ))}
          </Row>
          <Btn
            title={t('recordPaymentFor', { plan: plan(months), amount: T.money(app.platform.monthlyFee * months, app.platform.currency) })}
            onPress={() => {
              recordPayment(salon.id, months);
              flash('paymentRecorded');
            }}
          />
          <Btn variant="outline" title={t('extendDays', { n: 7 })} onPress={() => extendSubscription(salon.id, 7)} />
          <Btn
            variant="outline"
            icon="logo-whatsapp"
            title={t('remindOwner')}
            onPress={() => whatsappTo(salon.ownerPhone, t('remindMsg', { name: salon.name, date: T.dateFull(salon.paidUntil) }))}
          />
          <Btn
            title={t(salon.suspended ? 'resume' : 'suspend')}
            variant={salon.suspended ? 'outline' : 'danger'}
            onPress={() => updateSalon(salon.id, { suspended: !salon.suspended })}
          />
        </>
      ) : null}
      {note ? <Banner tone="success" text={t(note)} /> : null}

      <Field label={t('salonName')} value={name} onChangeText={setName} />
      <View style={{ gap: 8 }}>
        <Txt weight="medium" size={14} color={colors.muted}>{t('salonType')}</Txt>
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
                  <P>{`${T.dateFull(p.date)} · ${plan(p.months ?? 1)}`}</P>
                  <Txt weight="bold">{T.money(p.amount, p.currency)}</Txt>
                </Row>
              ))}
            </Card>
          ) : (
            <P muted>{t('noPayments')}</P>
          )}
          <Btn
            title={t('deleteSalon')}
            variant="danger"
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
