import { Ionicons } from '@expo/vector-icons';
import { useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { Badge, Btn, Chip, Row, Txt, type Tone } from './ui';
import { CURRENCIES, currencyName } from '@/lib/currencies';
import { todayStr } from '@/lib/dates';
import { useT, type TKey } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { subInfo, type SubInfo, type SubState } from '@/lib/subscription';
import { colors } from '@/lib/theme';
import type { Salon } from '@/lib/types';

const TONE: Record<SubState, Tone> = { trial: 'success', active: 'success', expiring: 'warning', grace: 'danger', expired: 'danger', suspended: 'danger' };
const TINT: Record<Tone, string> = { success: '#EAF6F0', warning: '#FFF4E0', danger: '#FDECEF', muted: colors.field };
const TONE_COLOR: Record<Tone, string> = { success: colors.success, warning: colors.warning, danger: colors.danger, muted: colors.muted };

export function useSub(salon: Salon) {
  const { platform } = useApp();
  return subInfo(salon, platform, todayStr());
}

function useSubLabel(info: SubInfo) {
  const { t } = useT();
  return {
    trial: t('subTrial'),
    active: t('subActive'),
    expiring: info.daysLeft > 0 ? t('expiringSoon', { n: info.daysLeft }) : t('lastDayToday'),
    grace: t('subGrace'),
    expired: t('expired'),
    suspended: t('suspended'),
  }[info.state];
}

export function SubscriptionBadge({ salon }: { salon: Salon }) {
  const info = useSub(salon);
  return <Badge label={useSubLabel(info)} tone={TONE[info.state]} />;
}

export function usePlanLabel() {
  const { t } = useT();
  return (months: number) => t(`plan${months}` as TKey);
}

/** The subscription at a glance: state, time left and a bar that empties as it runs out. */
export function SubscriptionCard({ salon, children }: { salon: Salon; children?: ReactNode }) {
  const T = useT();
  const { t } = T;
  const { platform } = useApp();
  const info = useSub(salon);
  const label = useSubLabel(info);
  const tone = TONE[info.state];
  const stopped = info.state === 'expired' || info.state === 'suspended';
  const headline = stopped
    ? t('subStopped')
    : info.state === 'grace'
      ? info.graceLeft > 0 ? t('graceLeft', { n: info.graceLeft }) : t('graceLastDay')
      : info.daysLeft > 0 ? t('daysLeft', { n: info.daysLeft }) : t('lastDayToday');
  const line = info.state === 'grace' ? t('stopsOn', { date: T.dateFull(info.lastDay) }) : t('paidUntil', { date: T.dateFull(salon.paidUntil) });
  const fill = stopped ? 0 : info.state === 'grace' ? info.graceLeft / Math.max(1, platform.graceDays) : Math.min(1, info.daysLeft / 30);
  return (
    <View style={{ backgroundColor: TINT[tone], borderRadius: 20, padding: 18, gap: 8 }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Txt weight="bold" size={14} color={TONE_COLOR[tone]}>{info.state === 'expiring' ? t('subActive') : label}</Txt>
        <Txt size={14} color={colors.muted}>{t('subscription')}</Txt>
      </Row>
      <Txt weight="black" size={26}>{headline}</Txt>
      <View style={{ height: 8, borderRadius: 4, backgroundColor: 'rgba(0,0,0,0.08)', overflow: 'hidden' }}>
        <View style={{ width: `${Math.round(Math.max(0, fill) * 100)}%`, height: 8, borderRadius: 4, backgroundColor: TONE_COLOR[tone] }} />
      </View>
      <Txt size={14} color={colors.muted}>{line}</Txt>
      {children}
    </View>
  );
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
