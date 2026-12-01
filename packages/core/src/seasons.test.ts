import { describe, expect, it } from 'vitest';
import { FESTIVALS, seasonFor, upcomingFestivals } from './seasons';

describe('seasons', () => {
  it('follows the four Indian seasons', () => {
    expect(['2026-12-01', '2027-01-15', '2027-02-28'].map(seasonFor)).toEqual(['winter', 'winter', 'winter']);
    expect(seasonFor('2027-04-10')).toBe('summer');
    expect(seasonFor('2027-07-01')).toBe('monsoon');
    expect(seasonFor('2027-10-20')).toBe('post_monsoon');
  });
});

describe('festivals', () => {
  it('lists festivals in date order with valid dates', () => {
    const dates = FESTIVALS.map((f) => f.date);
    expect([...dates].sort()).toEqual(dates);
    for (const f of FESTIVALS) {
      expect(f.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      if (f.endDate) expect(f.endDate > f.date).toBe(true);
    }
    expect(new Set(FESTIVALS.map((f) => f.id)).size).toBe(FESTIVALS.length);
  });
  it('finds upcoming festivals, including ones in progress', () => {
    expect(upcomingFestivals('2026-12-01', 60).map((f) => f.id)).toEqual(['christmas-2026', 'lohri-2027', 'pongal-2027']);
    expect(upcomingFestivals('2027-10-03', 10).map((f) => f.id)).toEqual(['navratri-2027']);
    expect(upcomingFestivals('2027-12-26', 60)).toEqual([]);
  });
});
