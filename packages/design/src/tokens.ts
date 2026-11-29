/**
 * Tasty365 design tokens — the single source of truth for web and mobile.
 * Web turns these into CSS variables (see cssVariables); mobile reads them directly.
 * Brand colours: white + royal blue (decision D14). Dark mode is deferred.
 */

export const palette = {
  royal900: '#142C80',
  royal700: '#2448C4', // primary — deep royal blue (buttons, links, text-safe)
  royal500: '#4169E1', // secondary — classic royal blue (highlights, borders, icons)
  royal100: '#E3EAFC',
  royal50: '#F4F7FE',
  white: '#FFFFFF',
  line: '#E2E7F3',
  ink900: '#111A33',
  ink600: '#4A5573',
  ink400: '#636D88',
  red600: '#B3261E',
  red50: '#FCEEEE',
  vegGreen: '#2E8B3A', // Indian veg mark (regulatory convention, not brand)
  nonVegRed: '#A0352B', // Indian non-veg mark
} as const;

/** Brand: white + royal blue. */
export const colors = {
  primary: palette.royal700,
  primaryPressed: palette.royal900,
  onPrimary: palette.white,
  secondary: palette.royal500,
  secondarySoft: palette.royal100,
  accent: palette.royal500,
  accentText: palette.royal700,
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
