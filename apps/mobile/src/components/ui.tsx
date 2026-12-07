import type { ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { shadows } from '@tasty365/design';
import { colors, fontSize, radius, spacing, type, fonts } from '@/theme';
import { Press3D } from './press3d';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'dangerOutline';

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
  busy,
}: {
  title: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  busy?: boolean;
}) {
  const v = VARIANTS[variant];
  return (
    <Press3D
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || busy, busy }}
      disabled={disabled || busy}
      onPress={onPress}
      tilt={0}
      elevation={variant === 'ghost' ? null : 'sm'}
      pressedElevation={variant === 'ghost' ? null : 'pressed'}
      style={[styles.button, v.box, (disabled || busy) && styles.disabled]}>
      {busy ? <ActivityIndicator color={v.text.color} /> : <Text style={[styles.buttonText, v.text]}>{title}</Text>}
    </Press3D>
  );
}

const VARIANTS = {
  primary: { box: { backgroundColor: colors.primary }, text: { color: colors.onPrimary } },
  secondary: { box: { backgroundColor: colors.secondarySoft }, text: { color: colors.text } },
  ghost: { box: { backgroundColor: 'transparent' }, text: { color: colors.text } },
  danger: { box: { backgroundColor: colors.danger }, text: { color: colors.onPrimary } },
  dangerOutline: { box: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.danger }, text: { color: colors.danger } },
} as const;

export function Choice({
  selected,
  onPress,
  label,
  hint,
  multi,
}: {
  selected: boolean;
  onPress: () => void;
  label: string;
  hint?: string;
  multi?: boolean;
}) {
  return (
    <Press3D
      accessibilityRole={multi ? 'checkbox' : 'radio'}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      tilt={2}
      elevation={selected ? 'pressed' : 'sm'}
      pressedElevation="pressed"
      style={[styles.choice, selected && styles.choiceSelected]}>
      <Text style={type.label}>{label}</Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </Press3D>
  );
}

export function Field({ label, help, ...input }: TextInputProps & { label: string; help?: string }) {
  return (
    <View style={{ gap: spacing.sm }}>
      <Text style={type.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textSubtle}
        style={[styles.input, { boxShadow: shadows.well }]}
        {...input}
      />
      {help ? <Text style={type.small}>{help}</Text> : null}
    </View>
  );
}

export function Notice({ tone = 'info', children }: { tone?: 'info' | 'error'; children: ReactNode }) {
  const error = tone === 'error';
  return (
    <Text
      accessibilityRole={error ? 'alert' : 'text'}
      style={[styles.notice, error ? { backgroundColor: colors.dangerSoft, color: colors.danger } : { backgroundColor: colors.surfaceMuted, color: colors.text }]}>
      {children}
    </Text>
  );
}

export function NotConfigured() {
  return (
    <Notice>
      Accounts aren’t available in this version of the app yet. You can still browse recipes.
      {__DEV__ ? ' (Developers: set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in apps/mobile/.env or EAS settings.)' : ''}
    </Notice>
  );
}

export function Card({ children }: { children: ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontSize: fontSize.md, fontFamily: fonts.semibold },
  disabled: { opacity: 0.5 },
  choice: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.xl,
    borderWidth: 1.5,
    borderColor: colors.surfaceMuted,
    padding: spacing.lg,
    gap: 2,
  },
  choiceSelected: { borderColor: colors.primary, backgroundColor: colors.surface },
  hint: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textMuted },
  input: {
    borderRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontFamily: fonts.regular,
    fontSize: fontSize.md,
    color: colors.text,
    backgroundColor: colors.surfaceMuted,
  },
  notice: { fontFamily: fonts.regular, borderRadius: radius.xl, padding: spacing.lg, overflow: 'hidden', fontSize: fontSize.sm, lineHeight: 20 },
  card: { backgroundColor: colors.surface, borderRadius: radius['2xl'], padding: spacing.xl, gap: spacing.md, boxShadow: shadows.md },
});
