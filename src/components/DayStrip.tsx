import { Pressable, ScrollView } from 'react-native';

import { Txt } from './ui';
import { parseDate, todayStr } from '@/lib/dates';
import { useT } from '@/lib/i18n';
import { colors } from '@/lib/theme';

/** Horizontal day picker. */
export function DayStrip({ days, value, onChange }: { days: string[]; value: string; onChange: (d: string) => void }) {
  const T = useT();
  const today = todayStr();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
      {days.map((d) => {
        const on = d === value;
        return (
          <Pressable
            key={d}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(d)}
            style={{ width: 60, paddingVertical: 10, borderRadius: 14, alignItems: 'center', backgroundColor: on ? colors.primary : colors.field }}>
            <Txt size={12} color={on ? 'rgba(255,255,255,0.75)' : colors.muted} style={{ lineHeight: 16 }}>
              {d === today ? T.t('today') : T.dayShort(parseDate(d).getDay())}
            </Txt>
            <Txt weight="bold" size={20} color={on ? '#fff' : colors.text} style={{ lineHeight: 28 }}>{parseDate(d).getDate()}</Txt>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
