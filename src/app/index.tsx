import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Btn, Field, H, ListRow, Row, Screen, Title, Txt } from '@/components/ui';
import { hoursUntil } from '@/lib/booking';
import { useT } from '@/lib/i18n';
import { findSalonByCode, setLang, useApp } from '@/lib/store';
import { colors } from '@/lib/theme';

export default function Home() {
  const app = useApp();
  const T = useT();
  const { t, lang } = T;
  const insets = useSafeAreaInsets();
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
  const salons = codes.map((c) => app.salons.find((s) => s.code === c)).filter((s) => !!s);
  const next = app.bookings
    .filter((b) => b.customerId === app.profile.id && (b.status === 'pending' || b.status === 'confirmed') && hoursUntil(b) > 0)
    .sort((a, b) => hoursUntil(a) - hoursUntil(b))[0];
  const dashboard = app.session.role === 'admin' ? '/admin' : app.session.role === 'owner' ? '/owner' : null;

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between', paddingTop: insets.top + 12 }}>
        <Title>{t('appName')}</Title>
        <Pressable accessibilityRole="button" onPress={() => setLang(lang === 'ar' ? 'en' : 'ar')} style={{ minHeight: 44, justifyContent: 'center' }}>
          <Txt weight="medium" size={15} color={colors.muted}>{t('language')}</Txt>
        </Pressable>
      </Row>

      <View style={{ gap: 10, marginTop: 8 }}>
        <Field
          label={t('enterCode')}
          value={code}
          onChangeText={(v) => {
            setCode(v);
            setError(false);
          }}
          autoCapitalize="characters"
          autoCorrect={false}
          onSubmitEditing={open}
          returnKeyType="go"
          hint={error ? undefined : t('enterCodeHint')}
        />
        {error ? <Txt size={14} color={colors.danger}>{t('salonNotFound')}</Txt> : null}
        <Btn title={t('openSalon')} onPress={open} disabled={!code.trim()} />
        <Btn title={t('scanQr')} variant="ghost" icon="qr-code-outline" onPress={() => router.push('/scan')} />
      </View>

      <View>
        <ListRow
          title={t(next ? 'nextBooking' : 'myBookings')}
          subtitle={next ? `${T.date(next.date)} · ${T.time(next.start)}` : undefined}
          onPress={() => router.push('/bookings')}
          last={!salons.length}
        />
        {salons.length ? <H>{t('recentSalons')}</H> : null}
        {salons.map((s, i) => (
          <ListRow
            key={s.id}
            title={s.name}
            subtitle={s.address}
            trailing={app.favorites.includes(s.code) ? <Ionicons name="heart" size={16} color={colors.danger} /> : undefined}
            onPress={() => router.push(`/s/${s.code}`)}
            last={i === salons.length - 1}
          />
        ))}
      </View>

      {dashboard ? (
        <Btn title={t('goToDashboard')} variant="outline" onPress={() => router.push(dashboard)} />
      ) : (
        <Btn title={t('staffLogin')} variant="ghost" onPress={() => router.push('/login')} />
      )}
    </Screen>
  );
}
