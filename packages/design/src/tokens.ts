/**
 * Tasty365 design tokens — the single source of truth for web and mobile.
 * Web turns these into CSS variables (see cssVariables); mobile reads them directly.
 * Dark mode is deferred (blueprint §17), so only a light palette exists for now.
 */

export const palette = {
  forest900: '#0F3324',
  forest700: '#174D36', // primary — deep forest green
  forest500: '#2E7A57',
  sage400: '#84B88A', // secondary — natural green
  sage100: '#E3F0E4',
  cream50: '#FBFAF6',
  cream100: '#F7F5EF', // background — warm cream
  cream200: '#EDE9DE',
  gold500: '#E8B56A', // accent — warm gold
  gold700: '#9A6A1F',
  ink900: '#1C2420',
  ink600: '#4F5B55',
  ink400: '#7D8882',
  white: '#FFFFFF',
  red600: '#B3261E',
  red50: '#FCEEEE',
  vegGreen: '#2E8B3A', // Indian veg mark
  nonVegRed: '#A0352B', // Indian non-veg mark
} as const;

export const colors = {
  primary: palette.forest700,
  primaryPressed: palette.forest900,
  onPrimary: palette.white,
  secondary: palette.sage400,
  secondarySoft: palette.sage100,
  accent: palette.gold500,
  accentText: palette.gold700,
  background: palette.cream100,
  surface: palette.white,
  surfaceMuted: palette.cream200,
  border: palette.cream200,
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
