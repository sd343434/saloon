import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Badge, Btn, Chip, Row, Txt } from './ui';
import { CURRENCIES, currencyName } from '@/lib/currencies';
import { daysBetween, todayStr } from '@/lib/dates';
import { useT } from '@/lib/i18n';
import { colors } from '@/lib/theme';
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

export function Stars({ value, size = 16, onChange }: { value: number; size?: number; onChange?: (n: number) => void }) {
  return (
    <Row style={{ gap: onChange ? 8 : 2 }}>
      {[1, 2, 3, 4, 5].map((n) => {
        const star = <Ionicons name={value >= n - 0.25 ? 'star' : value >= n - 0.75 ? 'star-half' : 'star-outline'} size={size} color={colors.accent} />;
        return onChange ? (
          <Pressable key={n} accessibilityRole="button" accessibilityLabel={String(n)} onPress={() => onChange(n)} style={{ padding: 4 }}>
            {star}
          </Pressable>
        ) : (
          <View key={n}>{star}</View>
        );
      })}
    </Row>
  );
}

export function CurrencyPicker({ value, onChange }: { value: string; onChange: (code: string) => void }) {
  const { t, lang } = useT();
  const [open, setOpen] = useState(false);
  return (
    <View style={{ gap: 8 }}>
      <Txt weight="medium" size={14} color={colors.muted}>{t('currency')}</Txt>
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
