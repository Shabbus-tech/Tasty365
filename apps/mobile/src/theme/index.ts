import { StyleSheet } from 'react-native';
import { colors, fontSize, fontWeight, radius, spacing } from '@tasty365/design';

export { colors, fontSize, fontWeight, radius, spacing };

/**
 * Brand fonts (loaded in app/_layout with useFonts). Custom fonts on Android ignore fontWeight,
 * so each weight is its own family: use `fonts.*` instead of `fontWeight`.
 * - Playfair Display 600: hero heading and recipe titles.
 * - DM Sans: 700 section headings, 600 buttons, 500 navigation and labels, 400 body.
 */
export const fonts = {
  display: 'PlayfairDisplay_600SemiBold',
  regular: 'DMSans_400Regular',
  medium: 'DMSans_500Medium',
  semibold: 'DMSans_600SemiBold',
  bold: 'DMSans_700Bold',
} as const;

/** Display serif for hero headings and recipe titles. */
export const serif = fonts.display;

/** Shared text styles. Dark mode is deferred (blueprint §17), so the app is light-only. */
export const type = StyleSheet.create({
  display: { fontFamily: serif, fontSize: 32, lineHeight: 38, color: colors.text, letterSpacing: -0.4 },
  /** Section headings: DM Sans 700. */
  title: { fontFamily: fonts.bold, fontSize: 21, lineHeight: 27, color: colors.text, letterSpacing: -0.2 },
  /** Recipe titles on recipe pages and the hero card. */
  recipeTitle: { fontFamily: serif, fontSize: 26, lineHeight: 32, color: colors.text, letterSpacing: -0.2 },
  eyebrow: { fontSize: 11, fontFamily: fonts.semibold, color: colors.textSubtle, letterSpacing: 1.3, textTransform: 'uppercase' },
  body: { fontFamily: fonts.regular, fontSize: fontSize.md, color: colors.text, lineHeight: 22 },
  muted: { fontFamily: fonts.regular, fontSize: fontSize.md, color: colors.textMuted, lineHeight: 22 },
  small: { fontFamily: fonts.regular, fontSize: fontSize.sm, color: colors.textSubtle, lineHeight: 20 },
  label: { fontSize: fontSize.sm, fontFamily: fonts.medium, color: colors.text },
});
