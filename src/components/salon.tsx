import { useState } from 'react';
import { Text, View } from 'react-native';

import { Badge, Btn, Chip, Row } from './ui';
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

export function CurrencyPicker({ value, onChange }: { value: string; onChange: (code: string) => void }) {
  const { t, lang } = useT();
  const [open, setOpen] = useState(false);
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>{t('currency')}</Text>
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
