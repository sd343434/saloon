import { Redirect, Stack } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { SubscriptionCard, usePlanLabel, useSub } from '@/components/salon';
import { Banner, Btn, Card, Chip, H, P, Row, Screen, Txt } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useOwnerSalon } from '@/lib/owner';
import { whatsappTo } from '@/lib/share';
import { requestRenewal } from '@/lib/store';
import { EXPIRY_WARNING_DAYS, PLAN_MONTHS } from '@/lib/subscription';
import { colors } from '@/lib/theme';
import type { Salon } from '@/lib/types';

export default function OwnerSubscription() {
  const { salon } = useOwnerSalon();
  if (!salon) return <Redirect href="/login" />;
  return <Subscription salon={salon} />;
}

function Subscription({ salon }: { salon: Salon }) {
  const { app } = useOwnerSalon();
  const T = useT();
  const { t } = T;
  const plan = usePlanLabel();
  const info = useSub(salon);
  const [months, setMonths] = useState<number>(salon.renewRequest?.months ?? 1);
  const { platform } = app;
  const amount = T.money(platform.monthlyFee * months, platform.currency);
  const payments = app.payments.filter((p) => p.salonId === salon.id);
  const message = {
    trial: t('subTrialMsg'), active: t('subActiveMsg'), expiring: t('subExpiringMsg'),
    grace: t('subGraceMsg'), expired: t('subExpiredMsg'), suspended: t('subSuspendedOwner'),
  }[info.state];

  return (
    <Screen>
      <Stack.Screen options={{ title: t('subscription') }} />
      <SubscriptionCard salon={salon} />
      <P muted>{message}</P>

      {info.state === 'suspended' ? null : (
        <>
          <H>{t('choosePlan')}</H>
          <Row style={{ flexWrap: 'wrap', gap: 8 }}>
            {PLAN_MONTHS.map((m) => (
              <Chip key={m} label={plan(m)} selected={months === m} onPress={() => setMonths(m)} />
            ))}
          </Row>
          <Card>
            <Row style={{ justifyContent: 'space-between' }}>
              <Txt color={colors.muted}>{t('totalDue')}</Txt>
              <Txt weight="black" size={22}>{amount}</Txt>
            </Row>
            {platform.payInfo ? (
              <View style={{ gap: 2 }}>
                <Txt weight="bold" size={14} color={colors.muted}>{t('howToPay')}</Txt>
                <Txt size={15}>{platform.payInfo}</Txt>
              </View>
            ) : null}
          </Card>

          {salon.renewRequest ? <Banner tone="success" text={t('renewSent')} /> : null}
          {platform.supportPhone ? (
            <Btn
              icon="logo-whatsapp"
              title={t('renewWhatsapp')}
              onPress={() =>
                whatsappTo(platform.supportPhone, t('renewMsg', { name: salon.name, code: salon.code, plan: plan(months), amount }))
              }
            />
          ) : (
            <P muted>{t('noSupportPhone')}</P>
          )}
          {salon.renewRequest?.months === months ? null : (
            <Btn variant="outline" title={t('iPaid')} onPress={() => requestRenewal(salon.id, months)} />
          )}
        </>
      )}

      <H>{t('subRules')}</H>
      <View style={{ gap: 6 }}>
        {[t('subRule1', { n: EXPIRY_WARNING_DAYS }), t('subRule2', { n: platform.graceDays }), t('subRule3')].map((line, i) => (
          <Row key={i} style={{ alignItems: 'flex-start' }}>
            <Txt weight="bold" color={colors.muted}>{i + 1}</Txt>
            <Txt size={15} style={{ flex: 1 }}>{line}</Txt>
          </Row>
        ))}
      </View>

      <H>{t('payments')}</H>
      {payments.length ? (
        <View>
          {payments.map((p, i) => (
            <Row key={p.id} style={{ justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: i === payments.length - 1 ? 0 : 1, borderBottomColor: colors.border }}>
              <View>
                <Txt weight="bold" size={15}>{T.dateFull(p.date)}</Txt>
                <Txt size={13} color={colors.muted}>{t('paymentPeriod', { plan: plan(p.months ?? 1), date: T.dateFull(p.paidUntil) })}</Txt>
              </View>
              <Txt weight="bold">{T.money(p.amount, p.currency)}</Txt>
            </Row>
          ))}
        </View>
      ) : (
        <P muted>{t('noPayments')}</P>
      )}
    </Screen>
  );
}
