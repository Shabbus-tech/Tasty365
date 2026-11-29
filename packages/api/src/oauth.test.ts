import { describe, expect, it, vi } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { friendlyAuthError } from './errors';
import { getEnabledProviders, getOAuthUrl, isNewAccount, parseAuthRedirect, startOAuth } from './oauth';

const cfg = { url: 'https://x.supabase.co', anonKey: 'k' };

describe('getEnabledProviders', () => {
  it('reads the public auth settings', async () => {
    const f = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ external: { google: true, apple: false, email: true } }) });
    expect(await getEnabledProviders(cfg, f as unknown as typeof fetch)).toEqual({ google: true, apple: false });
    expect(f).toHaveBeenCalledWith('https://x.supabase.co/auth/v1/settings', { headers: { apikey: 'k' } });
  });
  it('hides providers when settings cannot be read', async () => {
    expect(await getEnabledProviders(cfg, vi.fn().mockRejectedValue(new Error('offline')) as unknown as typeof fetch)).toEqual({ google: false, apple: false });
  });
});

describe('OAuth start', () => {
  const client = (r: unknown) => ({ auth: { signInWithOAuth: vi.fn().mockResolvedValue(r) } }) as unknown as SupabaseClient & { auth: { signInWithOAuth: ReturnType<typeof vi.fn> } };
  it('redirects on web', async () => {
    const c = client({ data: {}, error: null });
    expect(await startOAuth(c, 'google', 'https://site/auth/callback')).toEqual({ ok: true });
    expect(c.auth.signInWithOAuth).toHaveBeenCalledWith({ provider: 'google', options: { redirectTo: 'https://site/auth/callback' } });
  });
  it('returns the URL on mobile without redirecting', async () => {
    const c = client({ data: { url: 'https://accounts.google.com/x' }, error: null });
    expect(await getOAuthUrl(c, 'google', 'tasty365://auth/callback')).toEqual({ ok: true, url: 'https://accounts.google.com/x' });
    expect(c.auth.signInWithOAuth).toHaveBeenCalledWith({ provider: 'google', options: { redirectTo: 'tasty365://auth/callback', skipBrowserRedirect: true } });
  });
  it('explains a provider that is not switched on', () => {
    expect(friendlyAuthError({ message: 'Unsupported provider: provider is not enabled', code: 'validation_failed', status: 400 })).toMatch(/isn’t switched on/);
  });
});

describe('parseAuthRedirect', () => {
  it('extracts the code', () => {
    expect(parseAuthRedirect('tasty365://auth/callback?code=abc123')).toEqual({ code: 'abc123' });
  });
  it('maps cancellations and errors, including in the hash', () => {
    expect(parseAuthRedirect('tasty365://auth/callback#error=access_denied&error_description=User+cancelled')).toEqual({ error: 'Sign-in was cancelled.' });
    expect(parseAuthRedirect('tasty365://auth/callback?error=server_error')).toEqual({ error: 'Sign-in didn’t complete. Please try again.' });
    expect(parseAuthRedirect('not a url')).toEqual({ error: 'Sign-in didn’t complete. Please try again.' });
  });
});

describe('isNewAccount', () => {
  const now = Date.parse('2026-12-02T10:00:00Z');
  it('treats accounts created in the last 10 minutes as new', () => {
    expect(isNewAccount({ created_at: '2026-12-02T09:58:00Z' }, now)).toBe(true);
    expect(isNewAccount({ created_at: '2026-11-01T09:58:00Z' }, now)).toBe(false);
    expect(isNewAccount(null, now)).toBe(false);
  });
});
