import { depth, shadows } from './depth';
import { colors, radius } from './tokens';

const kebab = (s: string) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

/** CSS custom properties for the web app, e.g. `--t-color-primary: #174D36`. */
export function cssVariables(): string {
  const lines: string[] = [];
  for (const [k, v] of Object.entries(colors)) lines.push(`--t-color-${kebab(k)}: ${v};`);
  for (const [k, v] of Object.entries(radius)) lines.push(`--t-radius-${k}: ${v}px;`);
  for (const [k, v] of Object.entries(shadows)) lines.push(`--t-shadow-${k}: ${v};`);
  lines.push(
    `--t-depth-perspective: ${depth.perspective}px;`,
    `--t-depth-tilt: ${depth.tiltDeg}deg;`,
    `--t-depth-lift: ${depth.liftPx}px;`,
    `--t-depth-pop: ${depth.popPx}px;`,
    `--t-depth-press: ${depth.pressScale};`,
  );
  return `:root{${lines.join('')}}`;
}
