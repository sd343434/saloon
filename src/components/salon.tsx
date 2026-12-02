import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { Badge, Btn, Card, Chip, Row, Txt } from './ui';
import { isOpenNow } from '@/lib/booking';
import { CURRENCIES, currencyName } from '@/lib/currencies';
import { daysBetween, todayStr } from '@/lib/dates';
import { useT } from '@/lib/i18n';
import { colors, gradients } from '@/lib/theme';
import type { Salon } from '@/lib/types';

/** Days before expiry at which a subscription counts as "expiring soon". */
export const EXPIRY_WARNING_DAYS = 7;

export function SubscriptionBadge({ salon }: { salon: Salon }) {
  const { t } = useT();
  const left = daysBetween(todayStr(), salon.paidUntil);
  if (salon.suspended) return <Badge label={t('suspended')} tone="danger" />;
  if (left < 0) return <Badge label={t('expired')} tone="danger" />;
  if (left <= EXPIRY_WARNING_DAYS) return <Badge label={t('expiringSoon', { n: left })} tone="warning" />;
  return <Badge label={t('subActive')} tone="success" />;
}

export function OpenBadge({ salon }: { salon: Salon }) {
  const { t } = useT();
  return isOpenNow(salon) ? <Badge label={t('openNow')} tone="success" /> : <Badge label={t('closedNow')} tone="muted" />;
}

/** Stand-in for a salon photo until salons can upload their own. */
export function SalonArt({ salon, height, style }: { salon: Salon; height: number; style?: StyleProp<ViewStyle> }) {
  return (
    <LinearGradient
      colors={gradients[salon.type]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[{ height, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }, style]}>
      <View style={{ position: 'absolute', width: height * 1.3, height: height * 1.3, borderRadius: height, backgroundColor: 'rgba(255,255,255,0.07)', top: -height * 0.5, end: -height * 0.3 }} />
      <View style={{ position: 'absolute', width: height * 0.8, height: height * 0.8, borderRadius: height, backgroundColor: 'rgba(255,255,255,0.06)', bottom: -height * 0.35, start: -height * 0.2 }} />
      <Ionicons name={salon.type === 'men' ? 'cut' : 'flower'} size={height * 0.36} color="rgba(255,255,255,0.9)" />
    </LinearGradient>
  );
}

/** Salon summary card with artwork on top, as used in lists. */
export function SalonCard({ salon, onPress }: { salon: Salon; onPress: () => void }) {
  const { t } = useT();
  return (
    <Card onPress={onPress} style={{ padding: 0, overflow: 'hidden', gap: 0 }}>
      <SalonArt salon={salon} height={110} />
      <View style={{ padding: 14, gap: 6 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <OpenBadge salon={salon} />
          <Badge label={t(salon.type)} tone="accent" />
        </Row>
        <Txt weight="bold" size={17}>{salon.name}</Txt>
        {salon.address ? (
          <Row style={{ gap: 6 }}>
            <Ionicons name="location-outline" size={15} color={colors.muted} />
            <Txt size={13} color={colors.muted} style={{ flex: 1 }}>{salon.address}</Txt>
          </Row>
        ) : null}
      </View>
    </Card>
  );
}

export function CurrencyPicker({ value, onChange }: { value: string; onChange: (code: string) => void }) {
  const { t, lang } = useT();
  const [open, setOpen] = useState(false);
  return (
    <View style={{ gap: 8 }}>
      <Txt weight="medium" size={13} color={colors.muted}>{t('currency')}</Txt>
      <Btn
        small
        variant="outline"
        icon={open ? 'chevron-up' : 'chevron-down'}
        title={currencyName(value, lang)}
        onPress={() => setOpen(!open)}
        style={{ alignSelf: 'flex-start' }}
      />
      {open ? (
        <Row style={{ flexWrap: 'wrap', gap: 8 }}>
          {CURRENCIES.map((c) => (
            <Chip
              key={c.code}
              label={`${c[lang]} · ${c.code}`}
              selected={c.code === value}
              onPress={() => {
                onChange(c.code);
                setOpen(false);
              }}
            />
          ))}
        </Row>
      ) : null}
    </View>
  );
}
