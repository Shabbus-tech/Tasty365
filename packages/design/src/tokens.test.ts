import { describe, expect, it } from 'vitest';
import { colors, contrastRatio, cssVariables } from './index';

// Blueprint §17: "Accessible contrast and readable nutrition data."
describe('colour accessibility (WCAG AA, 4.5:1 for body text)', () => {
  const pairs: [string, string, string][] = [
    ['text on background', colors.text, colors.background],
    ['muted text on background', colors.textMuted, colors.background],
    ['subtle text on background', colors.textSubtle, colors.background],
    ['text on surface', colors.text, colors.surface],
    ['on-primary text on primary', colors.onPrimary, colors.primary],
    ['primary on background', colors.primary, colors.background],
    ['accent text on surface', colors.accentText, colors.surface],
    ['primary text on muted surface', colors.primary, colors.surfaceMuted],
    ['primary text on soft secondary', colors.primary, colors.secondarySoft],
    ['white on secondary (royal blue)', colors.onPrimary, colors.secondary],
    ['brand blue on background', colors.brand, colors.background],
    ['subtle text on muted surface', colors.textSubtle, colors.surfaceMuted],
    ['muted text on soft secondary', colors.textMuted, colors.secondarySoft],
    ['dark text on accent (orange)', colors.onAccent, colors.accent],
    ['amber text on soft amber', colors.accentText, colors.accentSoft],
    ['white on leaf green', colors.onPrimary, colors.fresh],
    ['danger on surface', colors.danger, colors.surface],
  ];
  it.each(pairs)('%s', (_label, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });
});

describe('cssVariables', () => {
  it('exposes every colour token as a CSS variable', () => {
    const css = cssVariables();
    expect(css).toContain('--t-color-primary: #1D1B18;');
    expect(css).toContain('--t-color-brand: #17309A;');
    expect(css).toContain('--t-color-text-muted:');
    expect(css).toContain('--t-radius-lg: 16px;');
  });
});
