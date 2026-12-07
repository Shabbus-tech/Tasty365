import { describe, expect, it } from 'vitest';
import { cssVariables, depth, shadows, tiltFor } from './index';

describe('tiltFor', () => {
  it('is flat with the pointer in the centre', () => {
    expect(tiltFor(50, 40, 100, 80)).toEqual({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });
  });
  it('turns toward the pointer, up to the maximum tilt', () => {
    expect(tiltFor(100, 0, 100, 80)).toEqual({ rotateX: depth.tiltDeg, rotateY: depth.tiltDeg, glareX: 100, glareY: 0 });
    expect(tiltFor(0, 80, 100, 80, 10)).toEqual({ rotateX: -10, rotateY: -10, glareX: 0, glareY: 100 });
  });
  it('clamps points outside the box and survives a zero-size box', () => {
    expect(tiltFor(500, -20, 100, 80, 5)).toEqual({ rotateX: 5, rotateY: 5, glareX: 100, glareY: 0 });
    expect(tiltFor(10, 10, 0, 0)).toEqual({ rotateX: 0, rotateY: 0, glareX: 50, glareY: 50 });
  });
});

describe('shadows', () => {
  it('are tinted with the warm ink, never pure black', () => {
    for (const s of Object.values(shadows)) {
      expect(s).toContain('rgb(29 27 24 /');
      expect(s).not.toMatch(/#|rgb\(0 0 0/);
    }
  });
  it('are exposed to the web as CSS variables', () => {
    const css = cssVariables();
    expect(css).toContain(`--t-shadow-md: ${shadows.md};`);
    expect(css).toContain(`--t-depth-perspective: ${depth.perspective}px;`);
    expect(css).toContain(`--t-depth-tilt: ${depth.tiltDeg}deg;`);
  });
});
