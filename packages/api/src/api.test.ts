import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { friendlyAuthError, readSupabaseConfig, sendEmailCode, verifyEmailCode, deleteMyAccount } from './index';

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
  it('turns rate-limit errors into friendly text', async () => {
    const c = fakeClient({ signInWithOtp: vi.fn().mockResolvedValue({ error: { message: 'Email rate limit exceeded' } }) });
    expect(await sendEmailCode(c, 'a@b.co')).toEqual({ ok: false, error: 'Too many attempts. Please wait a minute and try again.' });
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

describe('friendlyAuthError', () => {
  it('never leaks raw messages', () => {
    expect(friendlyAuthError('Database error: relation xyz')).toBe('Something went wrong. Please try again.');
    expect(friendlyAuthError('Token has expired or is invalid')).toMatch(/expired/);
  });
});
