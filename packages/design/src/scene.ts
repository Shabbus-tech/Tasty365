/**
 * The 3D "day of food" world behind the website's home page (decision D34). Scrolling moves the
 * camera from a morning thali, past breakfast, a spice box and a vegetable market, to dinner at
 * night. Everything here is plain data and pure maths so it can be tested; the three.js scene in
 * apps/web only reads it. Colours are food colours for the 3D models, not UI colours (UI colours
 * stay in tokens.ts and must pass contrast; these never carry text).
 */

export const foodColors = {
  steel: '#CBD0D6',
  steelDark: '#8F969E',
  brass: '#C9A04A',
  copper: '#B8673A',
  clay: '#9A5634',
  wood: '#B98454',
  rice: '#F7F2E6',
  saffronRice: '#F2B544',
  dal: '#E2A531',
  curd: '#FBF8F1',
  sabzi: '#5E8F2E',
  curry: '#B5481F',
  roti: '#DDAE6E',
  turmeric: '#E8A317',
  chilliPowder: '#B8261B',
  cumin: '#7A5634',
  coriander: '#B59D5C',
  mustard: '#3D2B1F',
  garamMasala: '#6B3F26',
  salt: '#F4F1EA',
  tomato: '#D9412B',
  onion: '#8C3A69',
  carrot: '#E8742A',
  greenChilli: '#3F8F2C',
  redChilli: '#A8231A',
  leaf: '#4E9A2F',
  pea: '#7CB342',
  lemon: '#F2D33B',
  banana: '#F3D46B',
  berry: '#7B2D5B',
  orange: '#F29111',
  chai: '#B07A4E',
  cardamom: '#8DA55B',
  cinnamon: '#8A4B2A',
  flame: '#FFB347',
} as const;

export type FoodColor = keyof typeof foodColors;

/** Sky, light and ground at points of the day. `at` is scroll progress from 0 (top) to 1 (end). */
export interface SkyKey {
  at: number;
  sky: string;
  ground: string;
  sun: string;
  sunIntensity: number;
  ambient: number;
}

export const SKY_KEYS: readonly SkyKey[] = [
  { at: 0, sky: '#FBF1DF', ground: '#F1E4CF', sun: '#FFE2B0', sunIntensity: 2.4, ambient: 1.1 }, // sunrise
  { at: 0.3, sky: '#FDF8EF', ground: '#F4ECDD', sun: '#FFF6E6', sunIntensity: 2.8, ambient: 1.25 }, // midday
  { at: 0.62, sky: '#F7D3A0', ground: '#EDD0A8', sun: '#FFB36B', sunIntensity: 2.2, ambient: 0.95 }, // golden hour
  { at: 0.82, sky: '#C38A97', ground: '#A87B7E', sun: '#FF9A6B', sunIntensity: 1.2, ambient: 0.7 }, // dusk
  { at: 1, sky: '#1F2A55', ground: '#2A2F4A', sun: '#9FB4FF', sunIntensity: 0.55, ambient: 0.45 }, // night
];

/** Stops along the way, shown in the little clock while scrolling. */
export const SCENE_STOPS = [
  { at: 0, label: 'Morning thali' },
  { at: 0.22, label: 'Breakfast' },
  { at: 0.44, label: 'Spice box' },
  { at: 0.66, label: 'Fresh produce' },
  { at: 0.88, label: 'Dinner' },
] as const;

const clamp01 = (v: number) => Math.min(1, Math.max(0, Number.isFinite(v) ? v : 0));

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Mix two #RRGGBB colours; t = 0 gives a, t = 1 gives b. */
export function mixHex(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const k = clamp01(t);
  const c = (x: number, y: number) => Math.round(x + (y - x) * k).toString(16).padStart(2, '0');
  return `#${c(ar, br)}${c(ag, bg)}${c(ab, bb)}`.toUpperCase();
}

/** Sky, ground and light for a scroll progress, blended between the two nearest keys. */
export function skyAt(progress: number): Omit<SkyKey, 'at'> {
  const p = clamp01(progress);
  let i = 0;
  while (i < SKY_KEYS.length - 2 && p > SKY_KEYS[i + 1]!.at) i++;
  const a = SKY_KEYS[i]!;
  const b = SKY_KEYS[i + 1]!;
  const t = (p - a.at) / (b.at - a.at);
  const lerp = (x: number, y: number) => Math.round((x + (y - x) * clamp01(t)) * 1000) / 1000;
  return {
    sky: mixHex(a.sky, b.sky, t),
    ground: mixHex(a.ground, b.ground, t),
    sun: mixHex(a.sun, b.sun, t),
    sunIntensity: lerp(a.sunIntensity, b.sunIntensity),
    ambient: lerp(a.ambient, b.ambient),
  };
}

/** Time of day for a scroll progress: 7:00 am at the top to 9:00 pm at the end, in 15-minute steps. */
export function clockAt(progress: number): string {
  const minutes = 7 * 60 + Math.round((clamp01(progress) * 14 * 60) / 15) * 15;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m.toString().padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
}

/** The stop the visitor has reached (the last one at or before the progress). */
export function stopAt(progress: number): (typeof SCENE_STOPS)[number] {
  const p = clamp01(progress);
  let stop: (typeof SCENE_STOPS)[number] = SCENE_STOPS[0];
  for (const s of SCENE_STOPS) if (p >= s.at) stop = s;
  return stop;
}

/** Scroll progress of a page: 0 at the top, 1 at the bottom; 0 when the page doesn't scroll. */
export function scrollProgress(scrollY: number, pageHeight: number, viewportHeight: number): number {
  const range = pageHeight - viewportHeight;
  return range > 0 ? clamp01(scrollY / range) : 0;
}

/** Smoothstep easing, used so the camera settles gently at each stop. */
export function easeInOut(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}
