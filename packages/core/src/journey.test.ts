import { describe, expect, it } from 'vitest';
import { streaks } from './journey';

describe('streaks', () => {
  it('finds the longest run and the run up to today', () => {
    expect(streaks(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-10', '2026-12-11'], '2026-12-11')).toEqual({ current: 2, longest: 3 });
  });
  it('keeps the streak alive until the end of today', () => {
    expect(streaks(['2026-12-09', '2026-12-10'], '2026-12-11').current).toBe(2);
    expect(streaks(['2026-12-08', '2026-12-09'], '2026-12-11').current).toBe(0);
  });
  it('crosses month and year ends; repeats on one day count once', () => {
    expect(streaks(['2026-12-31', '2027-01-01', '2027-01-01'], '2027-01-01')).toEqual({ current: 2, longest: 2 });
    expect(streaks([], '2027-01-01')).toEqual({ current: 0, longest: 0 });
  });
});
