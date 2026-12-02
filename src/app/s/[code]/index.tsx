import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OpenBadge, SalonArt } from '@/components/salon';
import { Avatar, BackBtn, Badge, Banner, Btn, Card, Divider, Empty, GlassBtn, Row, Screen, Tabs, Txt, type IconName } from '@/components/ui';
import { isSalonActive } from '@/lib/booking';
import { todayStr } from '@/lib/dates';
import { useT } from '@/lib/i18n';
import { callSalon, mapSalon, shareSalon, whatsappSalon } from '@/lib/share';
import { rememberSalon, useApp } from '@/lib/store';
import { colors } from '@/lib/theme';

type Tab = 'services' | 'team' | 'about';

export default function SalonPage() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const app = useApp();
  const T = useT();
  const { t } = T;
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('services');
  const [copied, setCopied] = useState(false);
  const salon = app.salons.find((s) => s.code === String(code).toUpperCase());

  useEffect(() => {
    if (salon) rememberSalon(salon.code);
  }, [salon?.code]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!salon) {
    return (
      <Screen>
        <View style={{ paddingTop: insets.top + 40 }}>
          <Empty icon="storefront-outline" text={t('salonNotFound')} />
        </View>
        <Btn title={t('home')} onPress={() => router.replace('/')} />
      </Screen>
    );
  }

  const active = isSalonActive(salon, todayStr());
  const services = app.services.filter((s) => s.salonId === salon.id && s.active);
  const team = app.staff.filter((m) => m.salonId === salon.id && m.active);
  const today = new Date().getDay();

  const share = async () => {
    if (await shareSalon(salon)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const actions: { icon: IconName; label: string; onPress: () => void; show: boolean }[] = [
    { icon: 'call-outline', label: t('call'), onPress: () => callSalon(salon), show: !!salon.phone },
    { icon: 'logo-whatsapp', label: t('whatsapp'), onPress: () => whatsappSalon(salon), show: !!salon.phone },
    { icon: 'navigate-outline', label: t('directions'), onPress: () => mapSalon(salon), show: !!salon.address },
    { icon: 'share-social-outline', label: copied ? t('copied') : t('share'), onPress: share, show: true },
  ];

  return (
    <Screen
      bleed
      footer={
        <Btn
          title={t('bookNow')}
          disabled={!active || !services.length || !team.length}
          onPress={() => router.push(`/s/${salon.code}/book`)}
        />
      }>
      <View style={{ marginHorizontal: -18 }}>
        <SalonArt salon={salon} height={230 + insets.top} />
        <Row style={{ position: 'absolute', top: insets.top + 12, start: 16, end: 16, justifyContent: 'space-between' }}>
          <BackBtn glass />
          <GlassBtn icon="share-social-outline" onPress={share} />
        </Row>
      </View>

      <View style={{ gap: 8 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <OpenBadge salon={salon} />
          <Badge label={t(salon.type)} tone="accent" />
        </Row>
        <Txt weight="black" size={24}>{salon.name}</Txt>
        {salon.address ? (
          <Row style={{ gap: 6 }}>
            <Ionicons name="location-outline" size={16} color={colors.muted} />
            <Txt size={14} color={colors.muted} style={{ flex: 1 }}>{salon.address}</Txt>
          </Row>
        ) : null}
      </View>

      <Row style={{ justifyContent: 'space-around', marginVertical: 4 }}>
        {actions.filter((a) => a.show).map((a) => (
          <Pressable key={a.icon} accessibilityRole="button" onPress={a.onPress} style={{ alignItems: 'center', gap: 6, minWidth: 64 }}>
            <View style={{ width: 52, height: 52, borderRadius: 26, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name={a.icon} size={22} color={colors.primary} />
            </View>
            <Txt weight="medium" size={12} color={colors.muted}>{a.label}</Txt>
          </Pressable>
        ))}
      </Row>

      {active ? null : <Banner tone="warning" text={t('notAccepting')} />}

      <Tabs
        value={tab}
        onChange={setTab}
        options={[
          { value: 'services', label: `${t('services')} (${services.length})` },
          { value: 'team', label: `${t('team')} (${team.length})` },
          { value: 'about', label: t('about') },
        ]}
      />

      {tab === 'services' ? (
        services.length ? (
          services.map((s) => (
            <Card key={s.id} style={{ paddingVertical: 14 }}>
              <Row>
                <View style={{ flex: 1, gap: 2 }}>
                  <Txt weight="bold" size={16}>{s.name}</Txt>
                  <Txt size={13} color={colors.muted}>{t('minutes', { n: s.duration })}</Txt>
                </View>
                <Txt weight="black" size={16} color={colors.primary}>{T.money(s.price, salon.currency)}</Txt>
              </Row>
            </Card>
          ))
        ) : (
          <Empty icon="cut-outline" text={t('noServices')} />
        )
      ) : null}

      {tab === 'team' ? (
        team.length ? (
          <Row style={{ flexWrap: 'wrap', gap: 12 }}>
            {team.map((m) => (
              <Card key={m.id} style={{ width: '47%', flexGrow: 1, alignItems: 'center', gap: 8 }}>
                <Avatar name={m.name} size={60} />
                <Txt weight="bold" size={15}>{m.name}</Txt>
                <Txt size={12} color={colors.muted}>{t('servicesCount', { n: m.serviceIds.length })}</Txt>
              </Card>
            ))}
          </Row>
        ) : (
          <Empty icon="people-outline" text={t('noStaff')} />
        )
      ) : null}

      {tab === 'about' ? (
        <>
          {salon.description ? <Txt color={colors.muted}>{salon.description}</Txt> : null}
          <Txt weight="bold" size={16}>{t('hours')}</Txt>
          <Card style={{ gap: 10 }}>
            {salon.hours.map((h, i) => (
              <View key={i} style={{ gap: 10 }}>
                {i ? <Divider /> : null}
                <Row style={{ justifyContent: 'space-between' }}>
                  <Txt weight={i === today ? 'bold' : 'regular'} color={i === today ? colors.primary : colors.text}>{T.dayName(i)}</Txt>
                  <Txt weight={i === today ? 'bold' : 'regular'} color={!h.open ? colors.muted : i === today ? colors.primary : colors.text}>
                    {h.open ? `${T.time(h.from)} – ${T.time(h.to)}` : t('closed')}
                  </Txt>
                </Row>
              </View>
            ))}
          </Card>
        </>
      ) : null}
    </Screen>
  );
}
