import { Redirect, Stack } from 'expo-router';
import { Switch, View } from 'react-native';

import { Btn, Row, Screen, Txt } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useOwnerSalon } from '@/lib/owner';
import { updateSalon } from '@/lib/store';
import { colors } from '@/lib/theme';
import type { DayHours } from '@/lib/types';

const STEP = 30;

export default function OwnerHours() {
  const { salon } = useOwnerSalon();
  const T = useT();
  const { t } = T;
  if (!salon) return <Redirect href="/login" />;

  const setDay = (i: number, patch: Partial<DayHours>) =>
    updateSalon(salon.id, { hours: salon.hours.map((h, j) => (j === i ? { ...h, ...patch } : h)) });

  return (
    <Screen>
      <Stack.Screen options={{ title: t('hours') }} />
      <View>
        {salon.hours.map((h, i) => (
          <View key={i} style={{ paddingVertical: 14, gap: 10, borderBottomWidth: i === 6 ? 0 : 1, borderBottomColor: colors.border }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <Txt weight="bold">{T.dayName(i)}</Txt>
              <Row>
                {h.open ? null : <Txt size={14} color={colors.muted}>{t('closed')}</Txt>}
                <Switch accessibilityLabel={T.dayName(i)} value={h.open} onValueChange={(open) => setDay(i, { open })} trackColor={{ true: colors.primary }} />
              </Row>
            </Row>
            {h.open ? (
              <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
                <Stepper
                  label={t('from')}
                  text={T.time(h.from)}
                  onMinus={() => setDay(i, { from: Math.max(0, h.from - STEP) })}
                  onPlus={() => setDay(i, { from: Math.min(h.to - STEP, h.from + STEP) })}
                />
                <Stepper
                  label={t('to')}
                  text={T.time(h.to % 1440)}
                  onMinus={() => setDay(i, { to: Math.max(h.from + STEP, h.to - STEP) })}
                  onPlus={() => setDay(i, { to: Math.min(1440, h.to + STEP) })}
                />
              </Row>
            ) : null}
          </View>
        ))}
      </View>
    </Screen>
  );
}

function Stepper({ label, text, onMinus, onPlus }: { label: string; text: string; onMinus: () => void; onPlus: () => void }) {
  return (
    <Row style={{ gap: 6 }}>
      <Txt size={14} color={colors.muted}>{label}</Txt>
      <Btn small variant="outline" title="−" onPress={onMinus} />
      <Txt weight="medium" size={15} center style={{ minWidth: 74 }}>{text}</Txt>
      <Btn small variant="outline" title="+" onPress={onPlus} />
    </Row>
  );
}
