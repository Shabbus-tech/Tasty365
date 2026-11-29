import { StyleSheet } from 'react-native';
import { colors, fontSize, fontWeight, radius, spacing } from '@tasty365/design';

export { colors, fontSize, fontWeight, radius, spacing };

/** Shared text styles. Dark mode is deferred (blueprint §17), so the app is light-only. */
export const type = StyleSheet.create({
  display: { fontSize: fontSize['2xl'], fontWeight: fontWeight.bold, color: colors.text, letterSpacing: -0.3 },
  title: { fontSize: fontSize.xl, fontWeight: fontWeight.semibold, color: colors.text },
  body: { fontSize: fontSize.md, color: colors.text, lineHeight: 22 },
  muted: { fontSize: fontSize.md, color: colors.textMuted, lineHeight: 22 },
  small: { fontSize: fontSize.sm, color: colors.textSubtle, lineHeight: 20 },
  label: { fontSize: fontSize.sm, fontWeight: fontWeight.medium, color: colors.text },
});
