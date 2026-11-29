import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { colors, fontSize, fontWeight, radius, spacing, type } from '@/theme';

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
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || busy, busy }}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => [styles.button, v.box, (disabled || busy) && styles.disabled, pressed && styles.pressed]}>
      {busy ? <ActivityIndicator color={v.text.color} /> : <Text style={[styles.buttonText, v.text]}>{title}</Text>}
    </Pressable>
  );
}

const VARIANTS = {
  primary: { box: { backgroundColor: colors.primary }, text: { color: colors.onPrimary } },
  secondary: { box: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }, text: { color: colors.primary } },
  ghost: { box: { backgroundColor: 'transparent' }, text: { color: colors.primary } },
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
    <Pressable
      accessibilityRole={multi ? 'checkbox' : 'radio'}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={[styles.choice, selected && styles.choiceSelected]}>
      <Text style={type.label}>{label}</Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </Pressable>
  );
}

export function Field({ label, help, ...input }: TextInputProps & { label: string; help?: string }) {
  return (
    <View style={{ gap: spacing.sm }}>
      <Text style={type.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textSubtle}
        style={styles.input}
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
      style={[styles.notice, error ? { backgroundColor: colors.dangerSoft, color: colors.danger } : { backgroundColor: colors.secondarySoft, color: colors.primary }]}>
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
    borderRadius: radius.md,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontSize: fontSize.md, fontWeight: fontWeight.semibold },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.85 },
  choice: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: 2,
  },
  choiceSelected: { borderColor: colors.primary, borderWidth: 2, backgroundColor: colors.secondarySoft },
  hint: { fontSize: fontSize.sm, color: colors.textMuted },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontSize: fontSize.md,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  notice: { borderRadius: radius.md, padding: spacing.lg, overflow: 'hidden', fontSize: fontSize.sm, lineHeight: 20 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: spacing.xl, gap: spacing.md },
});
