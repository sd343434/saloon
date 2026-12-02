import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Badge, Btn, Card, Empty, IconTile, Row, Screen, Segmented, Txt } from '@/components/ui';
import { todayStr } from '@/lib/dates';
import { useT } from '@/lib/i18n';
import { useOwnerSalon } from '@/lib/owner';
import { colors } from '@/lib/theme';

export default function OwnerServices() {
  const { app, salon } = useOwnerSalon();
  const T = useT();
  const { t, rtl } = T;
  const [tab, setTab] = useState<'services' | 'offers'>('services');
  if (!salon) return null;
  const services = app.services.filter((s) => s.salonId === salon.id);
  const offers = app.offers.filter((o) => o.salonId === salon.id);
  const today = todayStr();
  const chevron = <Ionicons name={rtl ? 'chevron-back' : 'chevron-forward'} size={18} color="#B4BFBB" />;

  return (
    <Screen
      footer={
        tab === 'services' ? (
          <Btn title={t('addService')} icon="add" onPress={() => router.push('/owner/service')} />
        ) : (
          <Btn title={t('addOffer')} icon="add" onPress={() => router.push('/owner/offer')} />
        )
      }>
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: 'services', label: t('services') },
          { value: 'offers', label: t('offers') },
        ]}
      />

      {tab === 'services' ? (
        services.length ? (
          services.map((s) => (
            <Card key={s.id} onPress={() => router.push({ pathname: '/owner/service', params: { id: s.id } })}>
              <Row style={{ gap: 12 }}>
                <IconTile icon="cut" />
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt weight="bold" size={16}>{s.name}</Txt>
                  <Txt size={13} color={colors.muted}>{t('minutes', { n: s.duration })}</Txt>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 4 }}>
                  <Txt weight="black" size={16} color={colors.primary}>{T.money(s.price, salon.currency)}</Txt>
                  {s.active ? null : <Badge label={t('inactive')} tone="muted" />}
                </View>
                {chevron}
              </Row>
            </Card>
          ))
        ) : (
          <Empty icon="cut-outline" text={t('noServices')} />
        )
      ) : offers.length ? (
        offers.map((o) => {
          const live = o.active && o.until >= today;
          return (
            <Card key={o.id} onPress={() => router.push({ pathname: '/owner/offer', params: { id: o.id } })}>
              <Row style={{ gap: 12 }}>
                <IconTile icon="pricetag" bg={colors.accentSoft} fg="#9A6708" />
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt weight="bold" size={16}>{o.title}</Txt>
                  <Txt size={13} color={colors.muted}>{`${t('offerOff', { n: o.percent })} · ${t('offerUntil', { date: T.dateFull(o.until) })}`}</Txt>
                </View>
                <Badge label={live ? t('active') : o.until < today ? t('offerEnded') : t('inactive')} tone={live ? 'success' : 'muted'} />
                {chevron}
              </Row>
            </Card>
          );
        })
      ) : (
        <Empty icon="pricetag-outline" text={t('noOffers')} />
      )}
    </Screen>
  );
}
