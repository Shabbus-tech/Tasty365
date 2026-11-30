import { describe, expect, it } from 'vitest';
import { balanceScore } from './balance';
import { MICRO_KEYS, percentDV, type Micros, type NutritionResult } from './nutrition';

const n = (main: Partial<NutritionResult['perServing']>, micros: Partial<Micros> = {}): NutritionResult => ({
  perServing: { kcal: 400, protein: 10, carbs: 50, fat: 10, fibre: 3, sugar: 5, sodiumMg: 400, satFat: 2, ...main },
  micros: { ...(Object.fromEntries(MICRO_KEYS.map((k) => [k, 0])) as Micros), ...micros },
  microsIncomplete: [], incomplete: [], servings: 2, totalGrams: 600, calculationVersion: 'v1', sources: [], approximations: [],
});

describe('balance score', () => {
  it('rewards protein, fibre, vitamins and minerals; penalises saturated fat, sodium and added sugar', () => {
    const good = balanceScore(n({ protein: 25, fibre: 10, sodiumMg: 300, satFat: 1 }, { potassiumMg: 900, ironMg: 5, magnesiumMg: 120, calciumMg: 200, vitaminCMg: 40, vitaminAUg: 300, folateUg: 150 }));
    const poor = balanceScore(n({ protein: 4, fibre: 1, sodiumMg: 1400, satFat: 12 }), 25);
    expect(good.score).toBeGreaterThanOrEqual(7);
    expect(good.band).toBe('well');
    expect(poor.score).toBeLessThan(4.5);
    expect(poor.band).toBe('less');
    expect(poor.negatives.map((i) => i.key)).toEqual(expect.arrayContaining(['satFat', 'sodiumMg', 'addedSugar']));
  });
  it('stays within 1–10 and lists items by % Daily Value', () => {
    const s = balanceScore(n({ kcal: 50 }));
    expect(s.score).toBeGreaterThanOrEqual(1);
    expect(s.score).toBeLessThanOrEqual(10);
    expect(s.positives[0]!.percentDV).toBeGreaterThanOrEqual(s.positives.at(-1)!.percentDV);
  });
  it('natural sugars are not penalised, only added sugar', () => {
    const plain = balanceScore(n({ sugar: 30 }));
    const sweetened = balanceScore(n({ sugar: 30 }), 20);
    expect(plain.score).toBeGreaterThan(sweetened.score);
    expect(plain.negatives.find((i) => i.key === 'addedSugar')!.amount).toBe(0);
  });
  it('computes % Daily Value', () => {
    expect(percentDV('sodiumMg', 1150)).toBe(50);
    expect(percentDV('ironMg', 9)).toBe(50);
    expect(percentDV('transFat', 1)).toBeNull();
  });
});
