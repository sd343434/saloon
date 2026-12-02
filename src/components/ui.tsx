import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState, type ComponentProps, type ReactNode } from 'react';
import {
  ActivityIndicator, Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type StyleProp, type TextInputProps, type TextProps, type TextStyle, type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useT } from '@/lib/i18n';
import { colors, fonts, radius, shadow, type FontWeight } from '@/lib/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

/** All text goes through here so the Arabic typeface and its weights apply everywhere. */
export function Txt({
  size = 15, weight = 'regular', color = colors.text, center, style, ...rest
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

export function Screen({
  children, footer, bleed,
}: { children: ReactNode; footer?: ReactNode; /** Content draws under the status bar (screens with a cover). */ bleed?: boolean }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.content, bleed && { paddingTop: 0 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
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

/** Full-width gradient cover. Negative margins cancel the screen padding. */
export function Cover({ gradient, children, style }: { gradient: readonly [string, string]; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const insets = useSafeAreaInsets();
  return (
    <LinearGradient
      colors={gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.cover, { paddingTop: insets.top + 14 }, style]}>
      <View style={styles.blobA} />
      <View style={styles.blobB} />
      {children}
    </LinearGradient>
  );
}

/** Round translucent button used on top of covers. */
export function GlassBtn({ icon, label, onPress }: { icon: IconName; label?: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.glass, label ? { paddingHorizontal: 14 } : { width: 42 }, pressed && { opacity: 0.7 }]}>
      <Ionicons name={icon} size={19} color="#fff" />
      {label ? <Txt weight="bold" size={13} color="#fff">{label}</Txt> : null}
    </Pressable>
  );
}

export function BackBtn({ glass }: { glass?: boolean }) {
  const { t, rtl } = useT();
  const go = () => (router.canGoBack() ? router.back() : router.replace('/'));
  const icon: IconName = rtl ? 'chevron-forward' : 'chevron-back';
  if (glass) return <GlassBtn icon={icon} onPress={go} />;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={t('back')} onPress={go} style={styles.backBtn}>
      <Ionicons name={icon} size={20} color={colors.text} />
    </Pressable>
  );
}

export function Card({ children, style, onPress }: { children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [styles.card, style, pressed && { opacity: 0.75 }]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

type BtnVariant = 'primary' | 'outline' | 'danger' | 'ghost' | 'success' | 'accent';

export function Btn({
  title, onPress, variant = 'primary', icon, disabled, small, style,
}: {
  title: string; onPress: () => void; variant?: BtnVariant; icon?: IconName; disabled?: boolean; small?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const bg = { primary: colors.primary, outline: colors.card, danger: colors.dangerSoft, ghost: 'transparent', success: colors.success, accent: colors.accent }[variant];
  const fg = { primary: '#fff', outline: colors.primary, danger: colors.danger, ghost: colors.primary, success: '#fff', accent: colors.text }[variant];
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn, small && styles.btnSmall, { backgroundColor: bg },
        variant === 'outline' && { borderWidth: 1.5, borderColor: colors.border },
        disabled && { opacity: 0.35 }, pressed && { opacity: 0.8 }, style,
      ]}>
      {icon ? <Ionicons name={icon} size={small ? 16 : 19} color={fg} /> : null}
      <Txt weight="bold" size={small ? 14 : 16} color={fg}>{title}</Txt>
    </Pressable>
  );
}

export function Field({ label, hint, icon, ...props }: TextInputProps & { label: string; hint?: string; icon?: IconName }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Txt weight="medium" size={13} color={colors.muted}>{label}</Txt>
      <View style={[styles.inputWrap, focused && { borderColor: colors.primary, backgroundColor: colors.card }, props.multiline && { alignItems: 'flex-start', paddingVertical: 12 }]}>
        {icon ? <Ionicons name={icon} size={19} color={colors.muted} /> : null}
        <TextInput
          placeholderTextColor="#A9B5B1"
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
          style={[styles.input, props.multiline && { minHeight: 70, textAlignVertical: 'top' }, props.style]}
        />
      </View>
      {hint ? <Txt size={12} color={colors.muted}>{hint}</Txt> : null}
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
      <Txt weight={selected ? 'bold' : 'medium'} size={14} color={selected ? '#fff' : colors.text}>{label}</Txt>
    </Pressable>
  );
}

/** Two or three equal options in one pill, for switching views. */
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
            style={[styles.segment, on && styles.segmentOn]}>
            <Txt weight={on ? 'bold' : 'medium'} size={14} color={on ? colors.text : colors.muted}>{o.label}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Underlined tabs, for sections of one page. */
export function Tabs<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <View style={styles.tabs}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.value)}
            style={[styles.tab, on && { borderBottomColor: colors.primary }]}>
            <Txt weight={on ? 'bold' : 'medium'} size={15} color={on ? colors.primary : colors.muted}>{o.label}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Radio/checkbox mark at the end of a selectable row. */
export function Check({ on }: { on: boolean }) {
  return (
    <View style={[styles.check, on && { backgroundColor: colors.primary, borderColor: colors.primary }]}>
      {on ? <Ionicons name="checkmark" size={15} color="#fff" /> : null}
    </View>
  );
}

export type Tone = 'success' | 'warning' | 'danger' | 'info' | 'muted' | 'accent';
const tones: Record<Tone, [string, string]> = {
  success: [colors.successSoft, colors.success],
  warning: [colors.warningSoft, colors.warning],
  danger: [colors.dangerSoft, colors.danger],
  info: [colors.infoSoft, colors.info],
  muted: ['#EEF1F0', colors.muted],
  accent: [colors.accentSoft, '#9A6708'],
};

export function Badge({ label, tone }: { label: string; tone: Tone }) {
  return (
    <View style={[styles.badge, { backgroundColor: tones[tone][0] }]}>
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: tones[tone][1] }} />
      <Txt weight="bold" size={12} color={tones[tone][1]} style={{ lineHeight: 16 }}>{label}</Txt>
    </View>
  );
}

export function Banner({ text, tone, icon = 'alert-circle' }: { text: string; tone: Tone; icon?: IconName }) {
  return (
    <View style={[styles.banner, { backgroundColor: tones[tone][0] }]}>
      <Ionicons name={icon} size={20} color={tones[tone][1]} />
      <Txt weight="medium" size={14} color={tones[tone][1]} style={{ flex: 1 }}>{text}</Txt>
    </View>
  );
}

/** Rounded square holding an icon, used to lead list rows. */
export function IconTile({ icon, bg = colors.primarySoft, fg = colors.primary, size = 46 }: { icon: IconName; bg?: string; fg?: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.32, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={icon} size={size * 0.46} color={fg} />
    </View>
  );
}

/** Circle with the first letter of a name. */
export function Avatar({ name, size = 46, bg = colors.primarySoft, fg = colors.primary }: { name: string; size?: number; bg?: string; fg?: string }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Txt weight="black" size={size * 0.42} color={fg} style={{ lineHeight: size * 0.6 }}>{name.trim().charAt(0).toUpperCase()}</Txt>
    </View>
  );
}

export function Empty({ icon, text }: { icon: IconName; text: string }) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 36, gap: 12 }}>
      <IconTile icon={icon} size={72} bg="#EEF1F0" fg="#B4BFBB" />
      <Txt color={colors.muted} center>{text}</Txt>
    </View>
  );
}

export function H({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Txt weight="black" size={18} style={[{ marginTop: 6 }, style]}>{children}</Txt>;
}

export function P({ children, muted, style }: { children: ReactNode; muted?: boolean; style?: StyleProp<TextStyle> }) {
  return <Txt color={muted ? colors.muted : colors.text} style={style}>{children}</Txt>;
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 10 }, style]}>{children}</View>;
}

export function Divider() {
  return <View style={{ height: 1, backgroundColor: colors.border }} />;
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
  content: { padding: 18, paddingBottom: 36 },
  inner: { width: '100%', maxWidth: 560, alignSelf: 'center', gap: 14 },
  footer: { backgroundColor: colors.card, paddingHorizontal: 18, paddingTop: 14, borderTopWidth: 1, borderTopColor: colors.border },
  cover: { marginHorizontal: -18, paddingHorizontal: 20, paddingBottom: 26, overflow: 'hidden' },
  blobA: { position: 'absolute', width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(255,255,255,0.07)', top: -70, end: -60 },
  blobB: { position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(255,255,255,0.05)', bottom: -50, start: -30 },
  glass: { height: 42, borderRadius: 21, backgroundColor: 'rgba(255,255,255,0.18)', flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center' },
  backBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', marginHorizontal: 6 },
  card: { backgroundColor: colors.card, borderRadius: radius, padding: 16, gap: 10, borderWidth: 1, borderColor: colors.border, ...shadow },
  btn: { minHeight: 54, borderRadius: 27, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  btnSmall: { minHeight: 40, paddingHorizontal: 16, borderRadius: 20 },
  inputWrap: { minHeight: 52, borderRadius: 15, borderWidth: 1.5, borderColor: 'transparent', backgroundColor: colors.field, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
  input: { flex: 1, minHeight: 48, fontFamily: fonts.medium, fontSize: 16, color: colors.text, outlineWidth: 0, outlineColor: 'transparent' },
  chip: { minHeight: 42, paddingHorizontal: 16, borderRadius: 21, backgroundColor: colors.card, borderWidth: 1.5, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  segmented: { flexDirection: 'row', backgroundColor: '#EAEFED', borderRadius: 24, padding: 4 },
  segment: { flex: 1, minHeight: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  segmentOn: { backgroundColor: colors.card, ...shadow },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.border },
  tab: { flex: 1, minHeight: 46, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 2.5, borderBottomColor: 'transparent', marginBottom: -1 },
  check: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, borderColor: '#C9D3CF', alignItems: 'center', justifyContent: 'center' },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, alignSelf: 'flex-start' },
  banner: { flexDirection: 'row', gap: 10, padding: 14, borderRadius: 16, alignItems: 'center' },
});
