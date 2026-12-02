import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge, Btn, Card, Field, H, P, Row, Screen } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { findSalonByCode, setLang, useApp } from '@/lib/store';
import { colors } from '@/lib/theme';

export default function Home() {
  const app = useApp();
  const { t, lang, rtl } = useT();
  const insets = useSafeAreaInsets();
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);

  const open = () => {
    const salon = findSalonByCode(code);
    if (!salon) return setError(true);
    setCode('');
    router.push(`/s/${salon.code}`);
  };

  const recent = app.recentCodes
    .map((c) => app.salons.find((s) => s.code === c))
    .filter((s) => !!s);
  const upcoming = app.bookings.filter(
    (b) => b.customerId === app.profile.id && (b.status === 'pending' || b.status === 'confirmed'),
  ).length;
  const dashboard = app.session.role === 'admin' ? '/admin' : app.session.role === 'owner' ? '/owner' : null;

  return (
    <Screen>
      <View style={[styles.hero, { paddingTop: insets.top + 20 }]}>
        <Pressable
          accessibilityRole="button"
          onPress={() => setLang(lang === 'ar' ? 'en' : 'ar')}
          style={styles.lang}>
          <Ionicons name="globe-outline" size={16} color="#fff" />
          <Text style={{ color: '#fff', fontWeight: '700' }}>{t('language')}</Text>
        </Pressable>
        <View style={styles.logo}>
          <Ionicons name="cut" size={30} color={colors.primary} />
        </View>
        <Text style={styles.title}>{t('appName')}</Text>
        <Text style={styles.tagline}>{t('tagline')}</Text>
      </View>

      {dashboard ? <Btn title={t('goToDashboard')} icon="grid-outline" onPress={() => router.push(dashboard)} /> : null}

      <Card>
        <Field
          label={t('enterCode')}
          hint={error ? undefined : t('enterCodeHint')}
          value={code}
          onChangeText={(v) => {
            setCode(v);
            setError(false);
          }}
          autoCapitalize="characters"
          autoCorrect={false}
          placeholder="MEN101"
          onSubmitEditing={open}
          returnKeyType="go"
        />
        {error ? <P style={{ color: colors.danger }}>{t('salonNotFound')}</P> : null}
        <Btn title={t('openSalon')} onPress={open} disabled={!code.trim()} />
        <Btn title={t('scanQr')} icon="qr-code-outline" variant="outline" onPress={() => router.push('/scan')} />
      </Card>

      <Card onPress={() => router.push('/bookings')}>
        <Row>
          <Ionicons name="calendar" size={22} color={colors.primary} />
          <H style={{ flex: 1 }}>{t('myBookings')}</H>
          {upcoming ? <Badge label={String(upcoming)} tone="info" /> : null}
          <Ionicons name={rtl ? 'chevron-back' : 'chevron-forward'} size={20} color={colors.muted} />
        </Row>
      </Card>

      {recent.length ? (
        <>
          <H>{t('recentSalons')}</H>
          {recent.map((s) => (
            <Card key={s.id} onPress={() => router.push(`/s/${s.code}`)}>
              <Row>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={{ fontSize: 16, fontWeight: '700', color: colors.text }}>{s.name}</Text>
                  {s.address ? <P muted>{s.address}</P> : null}
                </View>
                <Badge label={t(s.type)} tone={s.type === 'men' ? 'info' : 'warning'} />
              </Row>
            </Card>
          ))}
        </>
      ) : null}

      {dashboard ? null : <Btn title={t('staffLogin')} variant="ghost" icon="key-outline" onPress={() => router.push('/login')} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.primary, margin: -16, marginBottom: 2, padding: 24, paddingBottom: 28, alignItems: 'center', gap: 6, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  lang: { alignSelf: 'flex-end', flexDirection: 'row', gap: 6, alignItems: 'center', minHeight: 36, paddingHorizontal: 12, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.15)' },
  logo: { width: 64, height: 64, borderRadius: 32, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  title: { color: '#fff', fontSize: 28, fontWeight: '800' },
  tagline: { color: 'rgba(255,255,255,0.8)', fontSize: 15, textAlign: 'center' },
});
