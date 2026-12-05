import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { friendlyAuthError, readSupabaseConfig, sendEmailCode, verifyEmailCode, deleteMyAccount, setRecipeSaved, logCooked, completeEmailLink } from './index';

const fakeClient = (overrides: Record<string, unknown> = {}) => {
  const auth = {
    signInWithOtp: vi.fn().mockResolvedValue({ error: null }),
    verifyOtp: vi.fn().mockResolvedValue({ error: null }),
    signOut: vi.fn().mockResolvedValue({ error: null }),
    ...overrides,
  };
  return { auth, rpc: vi.fn().mockResolvedValue({ error: null }) } as unknown as SupabaseClient & { auth: typeof auth; rpc: ReturnType<typeof vi.fn> };
};

describe('readSupabaseConfig', () => {
  it('returns null when not configured', () => {
    expect(readSupabaseConfig(undefined, 'k')).toBeNull();
    expect(readSupabaseConfig('https://x.supabase.co', '')).toBeNull();
    expect(readSupabaseConfig('not-a-url', 'k')).toBeNull();
  });
  it('trims trailing slashes', () => {
    expect(readSupabaseConfig('https://x.supabase.co/', 'k')).toEqual({ url: 'https://x.supabase.co', anonKey: 'k' });
  });
});

describe('sendEmailCode', () => {
  it('rejects invalid emails without calling Supabase', async () => {
    const c = fakeClient();
    expect(await sendEmailCode(c, 'nope')).toEqual({ ok: false, error: 'Please enter a valid email address.' });
    expect(c.auth.signInWithOtp).not.toHaveBeenCalled();
  });
  it('normalises the email and creates users', async () => {
    const c = fakeClient();
    expect(await sendEmailCode(c, '  Asha@Example.com ')).toEqual({ ok: true });
    expect(c.auth.signInWithOtp).toHaveBeenCalledWith({ email: 'asha@example.com', options: { shouldCreateUser: true, emailRedirectTo: undefined } });
  });
  it('reports the per-address cooldown with the seconds to wait', async () => {
    const c = fakeClient({
      signInWithOtp: vi.fn().mockResolvedValue({ error: { message: 'For security purposes, you can only request this after 42 seconds.', code: 'over_email_send_rate_limit', status: 429 } }),
    });
    const r = await sendEmailCode(c, 'a@b.co');
    expect(r.ok).toBe(false);
    expect(r).toMatchObject({ retryAfterSeconds: 42, error: expect.stringMatching(/just sent a sign-in email.*42 seconds/) });
  });
});

describe('verifyEmailCode', () => {
  it('validates the code format', async () => {
    const c = fakeClient();
    expect((await verifyEmailCode(c, 'a@b.co', '12ab')).ok).toBe(false);
    expect(c.auth.verifyOtp).not.toHaveBeenCalled();
  });
  it('verifies email codes', async () => {
    const c = fakeClient();
    expect(await verifyEmailCode(c, 'a@b.co', ' 123456 ')).toEqual({ ok: true });
    expect(c.auth.verifyOtp).toHaveBeenCalledWith({ email: 'a@b.co', token: '123456', type: 'email' });
  });
});

describe('deleteMyAccount', () => {
  it('calls the database function then signs out', async () => {
    const c = fakeClient();
    expect(await deleteMyAccount(c)).toEqual({ ok: true });
    expect(c.rpc).toHaveBeenCalledWith('delete_my_account');
    expect(c.auth.signOut).toHaveBeenCalled();
  });
  it('does not sign out if deletion failed', async () => {
    const c = fakeClient();
    c.rpc.mockResolvedValue({ error: { message: 'boom' } });
    expect((await deleteMyAccount(c)).ok).toBe(false);
    expect(c.auth.signOut).not.toHaveBeenCalled();
  });
});

describe('recipes api', () => {
  const chain = (result: unknown) => {
    const c: Record<string, unknown> = {};
    for (const m of ['select', 'order', 'upsert', 'delete', 'eq', 'insert', 'update']) c[m] = vi.fn(() => c);
    (c as { then: unknown }).then = (res: (v: unknown) => unknown) => Promise.resolve(result).then(res);
    return c;
  };
  const client = (result: unknown, user: { id: string } | null = { id: 'u1' }) => {
    const q = chain(result);
    return { q, c: { auth: { getUser: vi.fn().mockResolvedValue({ data: { user } }) }, from: vi.fn(() => q) } as unknown as SupabaseClient };
  };

  it('rejects malformed slugs without a request', async () => {
    const { c } = client({ error: null });
    expect((await setRecipeSaved(c, 'DROP TABLE', true)).ok).toBe(false);
    expect(c.from).not.toHaveBeenCalled();
  });
  it('requires sign-in to save', async () => {
    const { c } = client({ error: null }, null);
    expect(await setRecipeSaved(c, 'rajma', true)).toEqual({ ok: false, error: 'Please sign in to save recipes.' });
  });
  it('saves and unsaves for the current user', async () => {
    const { c, q } = client({ error: null });
    expect(await setRecipeSaved(c, 'rajma', true)).toEqual({ ok: true });
    expect(q.upsert).toHaveBeenCalledWith({ user_id: 'u1', recipe_slug: 'rajma' }, expect.anything());
    expect(await setRecipeSaved(c, 'rajma', false)).toEqual({ ok: true });
    expect(q.eq).toHaveBeenCalledWith('user_id', 'u1');
  });
  it('treats a second "cooked" on the same day as success', async () => {
    const { c } = client({ error: { code: '23505' } });
    expect(await logCooked(c, 'rajma')).toEqual({ ok: true });
  });
  it('validates ratings', async () => {
    const { c } = client({ error: null });
    expect((await logCooked(c, 'rajma', 6)).ok).toBe(false);
    expect(await logCooked(c, 'rajma', 5)).toEqual({ ok: true });
  });
});

describe('completeEmailLink', () => {
  const c = (error: unknown) => ({ auth: { exchangeCodeForSession: vi.fn().mockResolvedValue({ error }) } }) as unknown as SupabaseClient;
  it('rejects missing or malformed codes without a request', async () => {
    expect((await completeEmailLink(c(null), null)).ok).toBe(false);
    expect((await completeEmailLink(c(null), 'x y')).ok).toBe(false);
  });
  it('exchanges a valid code', async () => {
    expect(await completeEmailLink(c(null), 'abc-123-def')).toEqual({ ok: true });
  });
  it('explains the same-device requirement', async () => {
    const r = await completeEmailLink(c({ message: 'PKCE code verifier not found in storage.' }), 'abc-123-def');
    expect(r).toEqual({ ok: false, error: expect.stringMatching(/same device/) });
  });
  it('maps expired links', async () => {
    expect((await completeEmailLink(c({ message: 'Token has expired or is invalid' }), 'abc-123-def')).ok).toBe(false);
  });
});

import { DEFAULT_PROFILE } from '@tasty365/core';
import { saveMyProfile } from './profile';
describe('saveMyProfile', () => {
  const run = async (row: Record<string, unknown>) => {
    const update = vi.fn().mockReturnValue({ eq: vi.fn().mockResolvedValue({ error: null }) });
    const select = { eq: () => ({ maybeSingle: () => Promise.resolve({ data: row, error: null }) }) };
    const client = {
      auth: { getUser: vi.fn().mockResolvedValue({ data: { user: { id: 'u1' } } }) },
      from: () => ({ select: () => select, update }),
    } as unknown as SupabaseClient;
    expect(await saveMyProfile(client, { ...DEFAULT_PROFILE, diets: ['vegetarian', 'non_vegetarian'], foodFocuses: ['gain_weight', 'tasty'] }, { completeOnboarding: true })).toEqual({ ok: true });
    return update.mock.calls[0]![0] as Record<string, unknown>;
  };
  const base = { id: 'u1', allergy_data_consent_at: null, onboarding_completed_at: null };
  it('saves the main food focus', async () => {
    expect((await run({ ...base, food_focus: null })).food_focus).toBe('gain_weight');
  });
  it('saves several diets and focuses once their columns exist', async () => {
    const u = await run({ ...base, food_focus: null, diets: [], food_focuses: [] });
    expect(u).toMatchObject({ diet: 'non_vegetarian', diets: ['vegetarian', 'non_vegetarian'], food_focuses: ['gain_weight', 'tasty'] });
  });
  it('still saves everything else before the food-focus migration is applied', async () => {
    const u = await run(base);
    expect('food_focus' in u).toBe(false);
    expect('diets' in u || 'food_focuses' in u).toBe(false);
    expect(u.diet).toBe('non_vegetarian');
    expect(u.onboarding_completed_at).toBeTruthy();
  });
});
