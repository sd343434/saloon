import { Pressable, ScrollView, View } from 'react-native';

import { Txt } from './ui';
import { parseDate, todayStr } from '@/lib/dates';
import { useT } from '@/lib/i18n';
import { colors } from '@/lib/theme';

/** Horizontal day picker. `dots` marks days that need attention. */
export function DayStrip({ days, value, onChange, dots }: { days: string[]; value: string; onChange: (d: string) => void; dots?: string[] }) {
  const T = useT();
  const today = todayStr();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -18 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 18 }}>
      {days.map((d) => {
        const on = d === value;
        return (
          <Pressable
            key={d}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(d)}
            style={{
              width: 62, paddingVertical: 10, borderRadius: 18, alignItems: 'center', gap: 2, borderWidth: 1,
              borderColor: on ? colors.primary : colors.border, backgroundColor: on ? colors.primary : colors.card,
            }}>
            <Txt weight="medium" size={12} color={on ? 'rgba(255,255,255,0.8)' : colors.muted} style={{ lineHeight: 16 }}>
              {d === today ? T.t('today') : T.dayShort(parseDate(d).getDay())}
            </Txt>
            <Txt weight="black" size={20} color={on ? '#fff' : colors.text} style={{ lineHeight: 26 }}>{parseDate(d).getDate()}</Txt>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: dots?.includes(d) ? colors.accent : 'transparent' }} />
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
