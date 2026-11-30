import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { addPlanEntries } from './planner';
import { entitlementFromRow, handleRevenueCatWebhook, joinPremiumWaitlist } from './premium';
import { setRecipeSaved } from './recipes';

const now = Date.parse('2026-12-01T00:00:00Z');
const row = (o: object = {}) => ({ plan: 'annual' as const, status: 'active' as const, store: 'play_store', expires_at: '2027-12-01T00:00:00Z', will_renew: true, ...o });

describe('entitlementFromRow (mirrors public.is_premium)', () => {
  it('active, grace, cancelled and billing-issue rows are premium until expiry', () => {
    for (const status of ['active', 'grace_period', 'cancelled', 'billing_issue'] as const) expect(entitlementFromRow(row({ status }), now).premium).toBe(true);
    expect(entitlementFromRow(row({ status: 'expired' }), now).premium).toBe(false);
    expect(entitlementFromRow(row({ expires_at: '2026-11-01T00:00:00Z' }), now).premium).toBe(false);
    expect(entitlementFromRow(null, now)).toEqual({ premium: false });
    expect(entitlementFromRow(row(), now)).toMatchObject({ plan: 'annual', willRenew: true });
  });
});

const fake = (result: unknown, user: { id: string } | null = { id: 'u1' }) => {
  const q: Record<string, unknown> = {};
  for (const m of ['select', 'upsert', 'delete', 'eq', 'maybeSingle']) q[m] = vi.fn(() => q);
  (q as { then: unknown }).then = (res: (v: unknown) => unknown) => Promise.resolve(result).then(res);
  return { q, c: { from: vi.fn(() => q), auth: { getUser: vi.fn().mockResolvedValue({ data: { user } }) } } as unknown as SupabaseClient };
};

describe('free limits surface as upgrade prompts', () => {
  it('11th save', async () => {
    const { c } = fake({ error: { code: '42501', message: 'new row violates row-level security policy' } });
    expect(await setRecipeSaved(c, 'rajma', true)).toEqual({ ok: false, error: expect.stringMatching(/free limit of 10/), limit: 'saves' });
  });
  it('planning beyond the window', async () => {
    const { c } = fake({ error: { code: '42501', message: 'new row violates row-level security policy' } });
    expect(await addPlanEntries(c, [{ date: '2026-12-20', mealType: 'lunch', recipeSlug: 'rajma', servings: 2 }])).toMatchObject({ ok: false, limit: 'plan_ahead' });
  });
});

describe('waitlist', () => {
  it('requires sign-in and a known plan', async () => {
    expect((await joinPremiumWaitlist(fake({ error: null }, null).c, 'annual', 'x')).ok).toBe(false);
    expect((await joinPremiumWaitlist(fake({ error: null }).c, 'weekly' as never, 'x')).ok).toBe(false);
    const { c, q } = fake({ error: null });
    expect(await joinPremiumWaitlist(c, 'annual', 'paywall')).toEqual({ ok: true });
    expect(q.upsert).toHaveBeenCalledWith({ user_id: 'u1', plan: 'annual', source: 'paywall' }, { onConflict: 'user_id' });
  });
});

describe('RevenueCat webhook', () => {
  const event = { event: { id: 'ev1', type: 'INITIAL_PURCHASE', app_user_id: 'u1' } };
  const apply = vi.fn().mockResolvedValue({ result: 'applied: active' });
  it('is disabled until a secret is configured', async () => {
    expect((await handleRevenueCatWebhook({ authorization: 'Bearer x', body: event, secret: undefined, applyEvent: apply })).status).toBe(503);
  });
  it('rejects calls without the shared secret', async () => {
    expect((await handleRevenueCatWebhook({ authorization: 'Bearer wrong', body: event, secret: 's3cret', applyEvent: apply })).status).toBe(401);
    expect((await handleRevenueCatWebhook({ authorization: null, body: event, secret: 's3cret', applyEvent: apply })).status).toBe(401);
    expect(apply).not.toHaveBeenCalled();
  });
  it('rejects malformed bodies', async () => {
    expect((await handleRevenueCatWebhook({ authorization: 'Bearer s3cret', body: { event: {} }, secret: 's3cret', applyEvent: apply })).status).toBe(400);
  });
  it('applies valid events and asks RevenueCat to retry on failure', async () => {
    expect(await handleRevenueCatWebhook({ authorization: 'Bearer s3cret', body: event, secret: 's3cret', applyEvent: apply })).toEqual({ status: 200, body: { result: 'applied: active' } });
    expect(apply).toHaveBeenCalledWith(event.event);
    const failing = vi.fn().mockResolvedValue({ error: 'db down' });
    expect((await handleRevenueCatWebhook({ authorization: 'Bearer s3cret', body: event, secret: 's3cret', applyEvent: failing })).status).toBe(500);
  });
});
