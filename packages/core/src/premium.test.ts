import { describe, expect, it } from 'vitest';
import { FREE, FREE_LIMITS, PLANS, canPlanDate, canSaveMore, hasFeature, lastPlannableDate, planBillingNote, planValue, priceSummary } from './premium';

const PREMIUM = { premium: true };

describe('plans', () => {
  it('uses the blueprint test prices', () => {
    expect(PLANS.map((p) => p.priceInr)).toEqual([99, 249, 799]);
  });
  it('computes per-month value and savings', () => {
    expect(planValue('monthly')).toEqual({ perMonth: 99, savingPct: 0 });
    expect(planBillingNote('monthly')).toBe('per month');
    expect(planBillingNote('quarterly')).toBe('₹83/month, billed every 3 months · save 16%');
    expect(planBillingNote('annual')).toBe('₹67/month, billed yearly · save 33%');
    expect(priceSummary()).toBe('₹99/month or ₹799/year');
    expect(planValue('quarterly')).toEqual({ perMonth: 83, savingPct: 16 });
    expect(planValue('annual')).toEqual({ perMonth: 67, savingPct: 33 });
  });
});

describe('free limits', () => {
  it('limits saved recipes on the free plan only', () => {
    expect(canSaveMore(FREE_LIMITS.savedRecipes - 1, FREE)).toBe(true);
    expect(canSaveMore(FREE_LIMITS.savedRecipes, FREE)).toBe(false);
    expect(canSaveMore(500, PREMIUM)).toBe(true);
  });
  it('lets free users plan today + 2 days, premium anything', () => {
    expect(lastPlannableDate('2026-12-02', FREE)).toBe('2026-12-04');
    expect(canPlanDate('2026-12-04', '2026-12-02', FREE)).toBe(true);
    expect(canPlanDate('2026-12-05', '2026-12-02', FREE)).toBe(false);
    expect(canPlanDate('2026-11-30', '2026-12-02', FREE)).toBe(true);
    expect(canPlanDate('2027-03-01', '2026-12-02', PREMIUM)).toBe(true);
  });
  it('gates premium features', () => {
    expect(hasFeature('fill_week', FREE)).toBe(false);
    expect(hasFeature('nutrition_filters', FREE)).toBe(false);
    expect(hasFeature('fill_week', PREMIUM)).toBe(true);
  });
});
