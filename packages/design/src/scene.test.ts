import { describe, expect, it } from 'vitest';
import { SCENE_STOPS, SKY_KEYS, clockAt, easeInOut, foodColors, mixHex, scrollProgress, skyAt, stopAt } from './index';

describe('3D scene maths', () => {
  it('mixes colours', () => {
    expect(mixHex('#000000', '#FFFFFF', 0)).toBe('#000000');
    expect(mixHex('#000000', '#FFFFFF', 1)).toBe('#FFFFFF');
    expect(mixHex('#000000', '#FFFFFF', 0.5)).toBe('#808080');
    expect(mixHex('#102030', '#102030', 0.3)).toBe('#102030');
  });
  it('follows the sky keys from sunrise to night', () => {
    expect(skyAt(0).sky).toBe(SKY_KEYS[0]!.sky);
    expect(skyAt(1).sky).toBe(SKY_KEYS.at(-1)!.sky);
    expect(skyAt(SKY_KEYS[2]!.at).sky).toBe(SKY_KEYS[2]!.sky);
    expect(skyAt(-5)).toEqual(skyAt(0));
    expect(skyAt(Number.NaN)).toEqual(skyAt(0));
    const mid = skyAt((SKY_KEYS[3]!.at + SKY_KEYS[4]!.at) / 2);
    expect(mid.sunIntensity).toBeCloseTo((SKY_KEYS[3]!.sunIntensity + SKY_KEYS[4]!.sunIntensity) / 2, 2);
  });
  it('gets darker toward night', () => {
    const lum = (hex: string) => parseInt(hex.slice(1, 3), 16) + parseInt(hex.slice(3, 5), 16) + parseInt(hex.slice(5, 7), 16);
    expect(lum(skyAt(1).sky)).toBeLessThan(lum(skyAt(0.5).sky));
    expect(skyAt(1).sunIntensity).toBeLessThan(skyAt(0.3).sunIntensity);
  });
  it('shows a clock from 7 am to 9 pm', () => {
    expect(clockAt(0)).toBe('7:00 am');
    expect(clockAt(5 / 14)).toBe('12:00 pm');
    expect(clockAt(1)).toBe('9:00 pm');
    expect(clockAt(0.01)).toBe('7:15 am');
  });
  it('names the stop reached', () => {
    expect(stopAt(0).label).toBe('Morning thali');
    expect(stopAt(0.5).label).toBe('Spice box');
    expect(stopAt(1).label).toBe(SCENE_STOPS.at(-1)!.label);
  });
  it('measures scroll progress safely', () => {
    expect(scrollProgress(0, 3000, 800)).toBe(0);
    expect(scrollProgress(1100, 3000, 800)).toBe(0.5);
    expect(scrollProgress(5000, 3000, 800)).toBe(1);
    expect(scrollProgress(0, 600, 800)).toBe(0);
  });
  it('eases in and out', () => {
    expect(easeInOut(0)).toBe(0);
    expect(easeInOut(0.5)).toBe(0.5);
    expect(easeInOut(1)).toBe(1);
  });
  it('uses valid hex food colours', () => {
    for (const c of [...Object.values(foodColors), ...SKY_KEYS.flatMap((k) => [k.sky, k.ground, k.sun])]) expect(c).toMatch(/^#[0-9A-F]{6}$/);
  });
});
