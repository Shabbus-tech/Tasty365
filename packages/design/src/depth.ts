import { palette } from './tokens';

/**
 * 3D look and feel (decision D33): soft layered shadows that lift surfaces off the page, cards
 * that tilt gently toward the pointer or finger, and buttons that press in. Shared by web (CSS
 * `box-shadow`) and mobile (React Native `boxShadow`, which takes the same strings).
 * Motion is decoration only: both apps switch tilt and press movement off for Reduce Motion.
 */

/** "29 27 24" from "#1D1B18": shadows are tinted with the warm ink, never pure black. */
function rgbChannels(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

const ink = rgbChannels(palette.ink900);
const layer = (y: number, blur: number, spread: number, alpha: number, inset = false) =>
  `${inset ? 'inset ' : ''}0 ${y}px ${blur}px ${spread}px rgb(${ink} / ${alpha})`;

/**
 * Elevation levels, lowest to highest. Each is a contact shadow plus a soft ambient one, which
 * reads as real depth rather than a flat drop shadow.
 * - sm: resting buttons, chips, small controls
 * - md: resting cards and photos
 * - lg: lifted cards (hover, tilt) and the hero photo
 * - xl: dialogs and sheets
 * - pressed: a control pushed into the page
 * - well: an input sunk into the page
 */
export const shadows = {
  sm: [layer(1, 2, 0, 0.08), layer(2, 6, -1, 0.08)].join(', '),
  md: [layer(1, 3, 0, 0.07), layer(8, 20, -6, 0.16)].join(', '),
  lg: [layer(2, 6, 0, 0.08), layer(22, 40, -12, 0.28)].join(', '),
  xl: [layer(4, 10, 0, 0.1), layer(32, 64, -16, 0.34)].join(', '),
  pressed: [layer(1, 2, 0, 0.1), layer(2, 4, 0, 0.12, true)].join(', '),
  well: [layer(2, 4, 0, 0.08, true), layer(0, 0, 1, 0.04, true)].join(', '),
} as const;

export type ShadowToken = keyof typeof shadows;

/** Tilt and press settings, in degrees, px/dp and unitless scale. */
export const depth = {
  /** Distance of the virtual camera for tilted cards (smaller = stronger 3D). */
  perspective: 900,
  /** Largest tilt of a card toward the pointer or finger. */
  tiltDeg: 7,
  /** How far a hovered card rises. */
  liftPx: 6,
  /** How far a layer (a tag on a photo) floats above its card. */
  popPx: 28,
  /** Size of a pressed button or card. */
  pressScale: 0.97,
} as const;

/**
 * Tilt for a pointer at (x, y) inside a box of the given size: the card turns its face toward
 * the pointer. Returns rotateX/rotateY in degrees plus the glare position in percent.
 * Points outside the box are clamped to its edge.
 */
export function tiltFor(
  x: number,
  y: number,
  width: number,
  height: number,
  maxDeg: number = depth.tiltDeg,
): { rotateX: number; rotateY: number; glareX: number; glareY: number } {
  if (!(width > 0) || !(height > 0)) return { rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 };
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  const px = clamp(x / width);
  const py = clamp(y / height);
  const round = (v: number) => Math.round(v * 100) / 100 || 0;
  return {
    // Pointer near the top tips the top edge away from the viewer (positive rotateX).
    rotateX: round((0.5 - py) * 2 * maxDeg),
    rotateY: round((px - 0.5) * 2 * maxDeg),
    glareX: round(px * 100),
    glareY: round(py * 100),
  };
}
