import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState, type ComponentProps, type ReactNode } from 'react';
import {
  ActivityIndicator, Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type StyleProp, type TextInputProps, type TextProps, type TextStyle, type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useT } from '@/lib/i18n';
import { colors, fonts, type FontWeight } from '@/lib/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

/** All text goes through here so the Arabic typeface and its weights apply everywhere. */
export function Txt({
  size = 16, weight = 'regular', color = colors.text, center, style, ...rest
}: TextProps & { size?: number; weight?: FontWeight; color?: string; center?: boolean }) {
  return (
    <Text
      {...rest}
      style={[
        { fontFamily: fonts[weight], fontSize: size, color, lineHeight: Math.round(size * 1.5) },
        center && { textAlign: 'center' },
        style,
      ]}
    />
  );
}

export function Screen({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.inner}>{children}</View>
      </ScrollView>
      {footer ? (
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 14) }]}>
          <View style={styles.inner}>{footer}</View>
        </View>
      ) : null}
    </View>
  );
}

export function Loading() {
  return (
    <View style={[styles.screen, { alignItems: 'center', justifyContent: 'center' }]}>
      <ActivityIndicator color={colors.primary} size="large" />
    </View>
  );
}

/** Plain icon button for headers. */
export function IconBtn({ icon, label, onPress, color = colors.text }: { icon: IconName; label: string; onPress: () => void; color?: string }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={6} style={styles.iconBtn}>
      <Ionicons name={icon} size={23} color={color} />
    </Pressable>
  );
}

export function BackBtn() {
  const { t, rtl } = useT();
  return (
    <IconBtn
      icon={rtl ? 'arrow-forward' : 'arrow-back'}
      label={t('back')}
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
    />
  );
}

/** Soft grey block for grouping a few related lines. */
export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

/** One line of a list: title, optional subtitle, optional trailing element, hairline below. */
export function ListRow({
  title, subtitle, leading, trailing, onPress, chevron = !!onPress, last,
}: {
  title: string; subtitle?: string; leading?: ReactNode; trailing?: ReactNode; onPress?: () => void; chevron?: boolean; last?: boolean;
}) {
  const { rtl } = useT();
  const body = (
    <>
      {leading}
      <View style={{ flex: 1, gap: 1 }}>
        <Txt weight="bold">{title}</Txt>
        {subtitle ? <Txt size={14} color={colors.muted}>{subtitle}</Txt> : null}
      </View>
      {trailing}
      {chevron ? <Ionicons name={rtl ? 'chevron-back' : 'chevron-forward'} size={18} color="#C4C4C7" /> : null}
    </>
  );
  const style = [styles.listRow, last && { borderBottomWidth: 0 }];
  if (!onPress) return <View style={style}>{body}</View>;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [style, pressed && { opacity: 0.6 }]}>
      {body}
    </Pressable>
  );
}

type BtnVariant = 'primary' | 'outline' | 'danger' | 'ghost';

export function Btn({
  title, onPress, variant = 'primary', icon, disabled, small, style,
}: {
  title: string; onPress: () => void; variant?: BtnVariant; icon?: IconName; disabled?: boolean; small?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const bg = { primary: colors.primary, outline: colors.bg, danger: colors.bg, ghost: 'transparent' }[variant];
  const fg = { primary: '#fff', outline: colors.text, danger: colors.danger, ghost: colors.text }[variant];
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn, small && styles.btnSmall, { backgroundColor: bg },
        (variant === 'outline' || variant === 'danger') && { borderWidth: 1, borderColor: colors.border },
        disabled && { opacity: 0.3 }, pressed && { opacity: 0.7 }, style,
      ]}>
      {icon ? <Ionicons name={icon} size={small ? 16 : 19} color={fg} /> : null}
      <Txt weight="bold" size={small ? 14 : 16} color={fg}>{title}</Txt>
    </Pressable>
  );
}

export function Field({ label, hint, ...props }: TextInputProps & { label: string; hint?: string }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Txt weight="medium" size={14} color={colors.muted}>{label}</Txt>
      <TextInput
        placeholderTextColor="#B9B9BD"
        accessibilityLabel={label}
        {...props}
        onFocus={(e) => {
          setFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          props.onBlur?.(e);
        }}
        style={[styles.input, focused && { borderColor: colors.primary }, props.multiline && { minHeight: 90, paddingTop: 12, textAlignVertical: 'top' }, props.style]}
      />
      {hint ? <Txt size={13} color={colors.muted}>{hint}</Txt> : null}
    </View>
  );
}

export function Chip({ label, selected, onPress, disabled, style }: { label: string; selected?: boolean; onPress?: () => void; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      disabled={disabled || !onPress}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      style={[styles.chip, selected && styles.chipOn, disabled && { opacity: 0.4 }, style]}>
      <Txt weight="medium" size={15} color={selected ? '#fff' : colors.text}>{label}</Txt>
    </Pressable>
  );
}

/** Two equal options in one bar, for switching views. */
export function Segmented<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <View style={styles.segmented}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.value)}
            style={[styles.segment, on && { backgroundColor: colors.bg }]}>
            <Txt weight={on ? 'bold' : 'medium'} size={15} color={on ? colors.text : colors.muted}>{o.label}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Round mark at the end of a selectable row. */
export function Check({ on }: { on: boolean }) {
  return (
    <View style={[styles.check, on && { backgroundColor: colors.primary, borderColor: colors.primary }]}>
      {on ? <Ionicons name="checkmark" size={16} color="#fff" /> : null}
    </View>
  );
}

export type Tone = 'success' | 'warning' | 'danger' | 'muted';
const toneColor: Record<Tone, string> = { success: colors.success, warning: colors.warning, danger: colors.danger, muted: colors.muted };

/** Status as coloured text; no pill, to keep lists quiet. */
export function Badge({ label, tone }: { label: string; tone: Tone }) {
  return <Txt weight="bold" size={13} color={toneColor[tone]}>{label}</Txt>;
}

export function Banner({ text, tone }: { text: string; tone: Tone }) {
  return (
    <View style={styles.banner}>
      <Txt weight="medium" size={15} color={toneColor[tone]}>{text}</Txt>
    </View>
  );
}

/** Circle with the first letter of a name. */
export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.field, alignItems: 'center', justifyContent: 'center' }}>
      <Txt weight="bold" size={size * 0.4} style={{ lineHeight: size * 0.6 }}>{name.trim().charAt(0).toUpperCase()}</Txt>
    </View>
  );
}

export function Empty({ text }: { text: string }) {
  return (
    <View style={{ paddingVertical: 48 }}>
      <Txt color={colors.muted} center>{text}</Txt>
    </View>
  );
}

/** Large page title. */
export function Title({ children }: { children: ReactNode }) {
  return <Txt weight="black" size={28}>{children}</Txt>;
}

/** Small grey label above a group. */
export function H({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Txt weight="bold" size={14} color={colors.muted} style={[{ marginTop: 14 }, style]}>{children}</Txt>;
}

export function P({ children, muted, style }: { children: ReactNode; muted?: boolean; style?: StyleProp<TextStyle> }) {
  return <Txt color={muted ? colors.muted : colors.text} style={style}>{children}</Txt>;
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 10 }, style]}>{children}</View>;
}

/** Alert.alert has no web implementation, so fall back to the browser dialogs there. */
export function confirmAction(title: string, message: string, yes: string, no: string, onYes: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onYes();
    return;
  }
  Alert.alert(title, message, [
    { text: no, style: 'cancel' },
    { text: yes, style: 'destructive', onPress: onYes },
  ]);
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40 },
  inner: { width: '100%', maxWidth: 520, alignSelf: 'center', gap: 14 },
  footer: { backgroundColor: colors.bg, paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: colors.field, borderRadius: 16, padding: 16, gap: 10 },
  listRow: { minHeight: 64, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  btn: { minHeight: 54, borderRadius: 14, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  btnSmall: { minHeight: 42, paddingHorizontal: 16, borderRadius: 12 },
  input: { minHeight: 54, borderRadius: 14, borderWidth: 1.5, borderColor: 'transparent', backgroundColor: colors.field, paddingHorizontal: 16, fontFamily: fonts.medium, fontSize: 17, color: colors.text, outlineWidth: 0, outlineColor: 'transparent' },
  chip: { minHeight: 46, paddingHorizontal: 16, borderRadius: 12, backgroundColor: colors.field, alignItems: 'center', justifyContent: 'center' },
  chipOn: { backgroundColor: colors.primary },
  segmented: { flexDirection: 'row', backgroundColor: colors.field, borderRadius: 14, padding: 4 },
  segment: { flex: 1, minHeight: 42, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  check: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, borderColor: '#CFCFD3', alignItems: 'center', justifyContent: 'center' },
  banner: { backgroundColor: colors.field, borderRadius: 14, padding: 14 },
});
