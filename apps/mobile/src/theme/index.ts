import { StyleSheet } from 'react-native';
import { colors, fontSize, fontWeight, radius, spacing } from '@tasty365/design';

export { colors, fontSize, fontWeight, radius, spacing };

/** Display serif (loaded in app/_layout with useFonts); falls back to the system font until ready. */
export const serif = 'Fraunces_500Medium';

/** Shared text styles. Dark mode is deferred (blueprint §17), so the app is light-only. */
export const type = StyleSheet.create({
  display: { fontFamily: serif, fontSize: 32, lineHeight: 38, color: colors.text, letterSpacing: -0.4 },
  title: { fontFamily: serif, fontSize: 23, lineHeight: 29, color: colors.text, letterSpacing: -0.2 },
  eyebrow: { fontSize: 11, fontWeight: fontWeight.semibold, color: colors.textSubtle, letterSpacing: 1.3, textTransform: 'uppercase' },
  body: { fontSize: fontSize.md, color: colors.text, lineHeight: 22 },
  muted: { fontSize: fontSize.md, color: colors.textMuted, lineHeight: 22 },
  small: { fontSize: fontSize.sm, color: colors.textSubtle, lineHeight: 20 },
  label: { fontSize: fontSize.sm, fontWeight: fontWeight.medium, color: colors.text },
});
