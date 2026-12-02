import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { OfferCard, SalonCard } from '@/components/salon';
import { Btn, Card, Cover, GlassBtn, H, IconTile, Row, Screen, Txt } from '@/components/ui';
import { activeOffer, hoursUntil } from '@/lib/booking';
import { todayStr } from '@/lib/dates';
import { useT } from '@/lib/i18n';
import { findSalonByCode, setLang, useApp } from '@/lib/store';
import { colors, fonts, gradients } from '@/lib/theme';

export default function Home() {
  const app = useApp();
  const T = useT();
  const { t, lang, rtl } = T;
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);

  const open = () => {
    if (!code.trim()) return;
    const salon = findSalonByCode(code);
    if (!salon) return setError(true);
    setCode('');
    router.push(`/s/${salon.code}`);
  };

  // Favourites first, then the other salons this customer has opened.
  const codes = [...app.favorites, ...app.recentCodes.filter((c) => !app.favorites.includes(c))];
  const recent = codes.map((c) => app.salons.find((s) => s.code === c)).filter((s) => !!s);
  const today = todayStr();
  const offers = recent.map((s) => ({ salon: s, offer: activeOffer(app.offers, s.id, today) })).filter((x) => !!x.offer);
  const next = app.bookings
    .filter((b) => b.customerId === app.profile.id && (b.status === 'pending' || b.status === 'confirmed') && hoursUntil(b) > 0)
    .sort((a, b) => hoursUntil(a) - hoursUntil(b))[0];
  const nextSalon = next ? app.salons.find((s) => s.id === next.salonId) : undefined;
  const dashboard = app.session.role === 'admin' ? '/admin' : app.session.role === 'owner' ? '/owner' : null;
  const chevron = rtl ? 'chevron-back' : 'chevron-forward';

  return (
    <Screen bleed>
      <Cover gradient={gradients.brand} style={{ gap: 18, paddingBottom: 30 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Row style={{ gap: 10 }}>
            <View style={styles.logo}>
              <Ionicons name="cut" size={20} color={colors.primary} />
            </View>
            <Txt weight="black" size={22} color="#fff">{t('appName')}</Txt>
          </Row>
          <GlassBtn icon="globe-outline" label={t('language')} onPress={() => setLang(lang === 'ar' ? 'en' : 'ar')} />
        </Row>
        <View style={{ gap: 2 }}>
          <Txt size={14} color="rgba(255,255,255,0.75)">{app.profile.name ? `${t('hello')}، ${app.profile.name}` : t('hello')}</Txt>
          <Txt weight="bold" size={20} color="#fff">{t('tagline')}</Txt>
        </View>
        <Row style={{ gap: 10 }}>
          <View style={styles.search}>
            <Ionicons name="search" size={19} color={colors.muted} />
            <TextInput
              value={code}
              onChangeText={(v) => {
                setCode(v);
                setError(false);
              }}
              placeholder={t('codePlaceholder')}
              accessibilityLabel={t('enterCode')}
              placeholderTextColor="#A9B5B1"
              autoCapitalize="characters"
              autoCorrect={false}
              onSubmitEditing={open}
              returnKeyType="go"
              style={styles.searchInput}
            />
            {code.trim() ? (
              <Pressable accessibilityRole="button" accessibilityLabel={t('openSalon')} onPress={open} style={styles.go}>
                <Ionicons name={rtl ? 'arrow-back' : 'arrow-forward'} size={18} color="#fff" />
              </Pressable>
            ) : null}
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={t('scanQr')} onPress={() => router.push('/scan')} style={styles.qr}>
            <Ionicons name="qr-code-outline" size={22} color={colors.primary} />
          </Pressable>
        </Row>
        {error ? <Txt weight="medium" size={13} color="#FFD9A0">{t('salonNotFound')}</Txt> : null}
      </Cover>

      {dashboard ? <Btn title={t('goToDashboard')} icon="grid-outline" onPress={() => router.push(dashboard)} /> : null}

      <Pressable accessibilityRole="button" onPress={() => router.push('/bookings')} style={styles.promo}>
        <View style={{ flex: 1, gap: 4 }}>
          <Txt weight="medium" size={13} color={colors.accent}>{next ? t('nextBooking') : t('myBookings')}</Txt>
          <Txt weight="black" size={18} color="#fff">
            {next ? `${T.date(next.date)} · ${T.time(next.start)}` : t('noUpcomingTitle')}
          </Txt>
          <Txt size={13} color="rgba(255,255,255,0.75)">{next ? nextSalon?.name ?? '' : t('noUpcomingText')}</Txt>
        </View>
        <View style={styles.promoIcon}>
          <Ionicons name="calendar" size={26} color={colors.primary} />
        </View>
      </Pressable>

      {offers.length ? (
        <>
          <H>{t('specialOffers')}</H>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -18 }} contentContainerStyle={{ gap: 12, paddingHorizontal: 18 }}>
            {offers.map(({ salon, offer }) => (
              <OfferCard key={offer!.id} offer={offer!} salonName={salon.name} onPress={() => router.push(`/s/${salon.code}`)} style={{ width: 300 }} />
            ))}
          </ScrollView>
        </>
      ) : null}

      <Row style={{ justifyContent: 'space-between' }}>
        <H>{t('recentSalons')}</H>
        <Pressable accessibilityRole="button" onPress={() => router.push('/bookings')} style={{ minHeight: 40, justifyContent: 'center' }}>
          <Row style={{ gap: 2 }}>
            <Txt weight="bold" size={13} color={colors.accent}>{t('myBookings')}</Txt>
            <Ionicons name={chevron} size={14} color={colors.accent} />
          </Row>
        </Pressable>
      </Row>
      {recent.length ? (
        recent.map((s) => <SalonCard key={s.id} salon={s} onPress={() => router.push(`/s/${s.code}`)} />)
      ) : (
        <Card>
          <Row>
            <IconTile icon="storefront-outline" />
            <Txt color={colors.muted} style={{ flex: 1 }}>{t('noSalonsYet')}</Txt>
          </Row>
        </Card>
      )}

      {dashboard ? null : <Btn title={t('staffLogin')} variant="ghost" icon="key-outline" onPress={() => router.push('/login')} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  logo: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  search: { flex: 1, height: 52, borderRadius: 16, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', gap: 10, paddingStart: 14, paddingEnd: 7 },
  searchInput: { flex: 1, height: 48, fontFamily: fonts.medium, fontSize: 16, color: colors.text, outlineWidth: 0, outlineColor: 'transparent' },
  go: { width: 38, height: 38, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  qr: { width: 52, height: 52, borderRadius: 16, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  promo: { backgroundColor: colors.primary, borderRadius: 20, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 4 },
  promoIcon: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
});
