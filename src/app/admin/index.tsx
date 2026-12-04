import { Redirect, Stack, router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { SubscriptionBadge, usePlanLabel } from '@/components/salon';
import { Btn, Chip, Empty, H, IconBtn, ListRow, Row, Screen, Txt } from '@/components/ui';
import { todayStr } from '@/lib/dates';
import { useT } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { subInfo, subUrgency } from '@/lib/subscription';
import { colors } from '@/lib/theme';

type Filter = 'all' | 'attention' | 'stopped';

function Stat({ value, label, color = colors.text }: { value: string; label: string; color?: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.field, borderRadius: 16, paddingVertical: 14, paddingHorizontal: 12, gap: 2 }}>
      <Txt weight="black" size={22} color={color}>{value}</Txt>
      <Txt size={13} color={colors.muted}>{label}</Txt>
    </View>
  );
}

export default function Admin() {
  const app = useApp();
  const T = useT();
  const { t } = T;
  const plan = usePlanLabel();
  const [filter, setFilter] = useState<Filter>('all');
  if (app.session.role !== 'admin') return <Redirect href="/login" />;

  const today = todayStr();
  const rows = app.salons
    .map((salon) => ({ salon, info: subInfo(salon, app.platform, today) }))
    .sort((a, b) => subUrgency(a.info) - subUrgency(b.info));
  const attention = rows.filter((r) => r.info.state === 'expiring' || r.info.state === 'grace');
  const stopped = rows.filter((r) => !r.info.accepting);
  const requests = rows.filter((r) => r.salon.renewRequest);
  const income = app.payments
    .filter((p) => p.date.slice(0, 7) === today.slice(0, 7) && p.currency === app.platform.currency)
    .reduce((n, p) => n + p.amount, 0);
  const list = filter === 'attention' ? attention : filter === 'stopped' ? stopped : rows;

  return (
    <Screen footer={<Btn title={t('addSalon')} onPress={() => router.push('/admin/salon')} />}>
      <Stack.Screen
        options={{
          title: t('salons'),
          headerLeft: () => <IconBtn icon="home-outline" label={t('home')} onPress={() => router.dismissTo('/')} />,
          headerRight: () => <IconBtn icon="settings-outline" label={t('platformSettings')} onPress={() => router.push('/admin/settings')} />,
        }}
      />
      <Row>
        <Stat value={String(rows.length)} label={t('statTotal')} />
        <Stat value={String(attention.length)} label={t('needsAttention')} color={attention.length ? colors.warning : colors.text} />
      </Row>
      <Row>
        <Stat value={String(stopped.length)} label={t('statStopped')} color={stopped.length ? colors.danger : colors.text} />
        <Stat value={T.money(income, app.platform.currency)} label={t('incomeMonth')} color={colors.success} />
      </Row>

      {requests.length ? (
        <View>
          <H>{t('renewRequests')}</H>
          {requests.map(({ salon }, i) => (
            <ListRow
              key={salon.id}
              title={salon.name}
              subtitle={`${t('renewRequested', { plan: plan(salon.renewRequest!.months) })} · ${T.dateFull(salon.renewRequest!.date)}`}
              onPress={() => router.push({ pathname: '/admin/salon', params: { id: salon.id } })}
              last={i === requests.length - 1}
            />
          ))}
        </View>
      ) : null}

      <Row style={{ flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
        <Chip label={t('filterAll')} selected={filter === 'all'} onPress={() => setFilter('all')} />
        <Chip label={`${t('needsAttention')} (${attention.length})`} selected={filter === 'attention'} onPress={() => setFilter('attention')} />
        <Chip label={`${t('statStopped')} (${stopped.length})`} selected={filter === 'stopped'} onPress={() => setFilter('stopped')} />
      </Row>
      <View>
        {list.length ? (
          list.map(({ salon }, i) => (
            <ListRow
              key={salon.id}
              title={salon.name}
              subtitle={`${salon.code} · ${t('paidUntil', { date: T.dateFull(salon.paidUntil) })}`}
              trailing={<SubscriptionBadge salon={salon} />}
              onPress={() => router.push({ pathname: '/admin/salon', params: { id: salon.id } })}
              last={i === list.length - 1}
            />
          ))
        ) : (
          <Empty text={t('nothingHere')} />
        )}
      </View>
    </Screen>
  );
}
