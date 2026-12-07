/**
 * Tasty365 design tokens — the single source of truth for web and mobile.
 * Web turns these into CSS variables (see cssVariables); mobile reads them directly.
 *
 * Design direction (decision D29, Dec 2026): calm, photo-led and editorial. Warm
 * near-black ink on white with soft warm greys; the logo's royal blue and amber are
 * kept as small brand accents rather than large fills. Dark mode is deferred.
 */

export const palette = {
  // Ink and warm neutrals (the main UI colours).
  ink900: '#1D1B18', // text and primary buttons
  ink700: '#3B3833', // pressed / hover on primary
  ink600: '#57534C', // muted text
  ink400: '#6B665E', // subtle text (passes AA on white and cream)
  line: '#ECE8E1',
  cream100: '#F1EEE8', // chips, selected rows
  cream50: '#F8F6F2', // soft sections and panels
  white: '#FFFFFF',
  // Brand accents from the Tasty365 logo.
  royal700: '#17309A',
  royal500: '#3654D1',
  amber400: '#F7B21A',
  orange500: '#F29111', // decorative fills only (fails contrast as text)
  amber800: '#A04F05', // amber-toned text that passes AA
  amber50: '#FDF5E7',
  leaf600: '#357A1A',
  red600: '#B3261E',
  red50: '#FCEEEE',
  vegGreen: '#2E8B3A', // Indian veg mark (regulatory convention, not brand)
  nonVegRed: '#A0352B', // Indian non-veg mark
} as const;

/** Calm neutral UI with brand accents (see header). */
export const colors = {
  primary: palette.ink900,
  primaryPressed: palette.ink700,
  onPrimary: palette.white,
  brand: palette.royal700,
  secondary: palette.royal500,
  secondarySoft: palette.cream100,
  accent: palette.orange500,
  accentLight: palette.amber400,
  accentSoft: palette.amber50,
  accentText: palette.amber800,
  onAccent: palette.ink900,
  fresh: palette.leaf600,
  background: palette.white,
  surface: palette.white,
  surfaceMuted: palette.cream50,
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
  lg: 16,
  xl: 20, // photo cards
  '2xl': 28,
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
