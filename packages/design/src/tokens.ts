/**
 * Tasty365 design tokens — the single source of truth for web and mobile.
 * Web turns these into CSS variables (see cssVariables); mobile reads them directly.
 * Brand colours from the Tasty365 logo: royal blue, amber-orange and leaf green (decision D24). Dark mode is deferred.
 */

export const palette = {
  // From the Tasty365 logo (bowl and "Tasty" wordmark).
  royal900: '#0E1F6B',
  royal700: '#17309A', // primary — logo deep royal blue
  royal500: '#3654D1', // lighter royal for highlights, borders, icons
  royal100: '#E4E9FB',
  royal50: '#F4F6FE',
  // From the logo's steam and "365" (amber → orange).
  amber400: '#F7B21A',
  orange500: '#F29111', // accent — decorative fills only (fails contrast as text)
  amber800: '#A04F05', // amber-toned text that passes AA on white
  amber50: '#FFF6E5',
  // From the logo's leaves.
  leaf600: '#357A1A',
  white: '#FFFFFF',
  line: '#E2E6F2',
  ink900: '#101A3D',
  ink600: '#475273',
  ink400: '#5F6A88',
  red600: '#B3261E',
  red50: '#FCEEEE',
  vegGreen: '#2E8B3A', // Indian veg mark (regulatory convention, not brand)
  nonVegRed: '#A0352B', // Indian non-veg mark
} as const;

/** Brand: white, deep royal blue (primary) and amber-orange (accent), from the logo. */
export const colors = {
  primary: palette.royal700,
  primaryPressed: palette.royal900,
  onPrimary: palette.white,
  secondary: palette.royal500,
  secondarySoft: palette.royal100,
  accent: palette.orange500,
  accentLight: palette.amber400,
  accentSoft: palette.amber50,
  accentText: palette.amber800,
  onAccent: palette.ink900,
  fresh: palette.leaf600,
  background: palette.white,
  surface: palette.white,
  surfaceMuted: palette.royal50,
  border: palette.line,
  text: palette.ink900,
  textMuted: palette.ink600,
  textSubtle: palette.ink400,
  danger: palette.red600,
  dangerSoft: palette.red50,
  veg: palette.vegGreen,
  nonVeg: palette.nonVegRed,
} as const;

export type ColorToken = keyof typeof colors;

/** 4-point spacing scale, in px (web) / dp (mobile). */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  '3xl': 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16, // cards
  xl: 24,
  pill: 999,
} as const;

export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  '2xl': 28,
  '3xl': 34,
} as const;

export const fontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;

/** Narrow content column used on web and tablets. */
export const maxContentWidth = 1120;

const kebab = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

/** CSS custom properties for the web app, e.g. `--t-color-primary: #174D36`. */
export function cssVariables(): string {
  const lines: string[] = [];
  for (const [k, v] of Object.entries(colors)) lines.push(`--t-color-${kebab(k)}: ${v};`);
  for (const [k, v] of Object.entries(radius)) lines.push(`--t-radius-${k}: ${v}px;`);
  return `:root{${lines.join('')}}`;
}
