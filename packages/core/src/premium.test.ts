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

describe('subscriptionSummary', () => {
  it('describes free, testing and paid plans', async () => {
    const { subscriptionSummary, TESTING_PERIOD } = await import('./premium');
    expect(subscriptionSummary(FREE)).toEqual({ status: 'Free', details: ['Save up to 10 recipes', 'Plan today and the next 2 days'] });
    expect(subscriptionSummary(TESTING_PERIOD).status).toBe('Premium — free during testing');
    expect(subscriptionSummary({ premium: true, plan: 'annual', expiresAt: '2027-03-01T10:00:00Z', willRenew: true, store: 'play_store' })).toEqual({
      status: 'Premium · Annual',
      details: ['Renews on 1 March 2027', 'Bought through Google Play. Change or cancel it there.'],
      manage: { label: 'Manage in Google Play', url: 'https://play.google.com/store/account/subscriptions' },
    });
    expect(subscriptionSummary({ premium: true, plan: 'monthly', expiresAt: '2027-01-05T00:00:00Z', willRenew: false, store: 'promotional' })).toEqual({
      status: 'Premium · Monthly',
      details: ['Ends on 5 January 2027. You won’t be charged again.'],
    });
  });
});
