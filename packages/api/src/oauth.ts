import type { SupabaseClient } from '@supabase/supabase-js';
import type { Result } from './auth';
import type { SupabaseConfig } from './config';
import { friendlyAuthError } from './errors';

export type OAuthProvider = 'google' | 'apple';

/**
 * Which sign-in methods are switched on in Supabase (public endpoint). Used to show
 * the Google/Apple buttons only once they are configured, so users never hit an error page.
 */
export async function getEnabledProviders(config: SupabaseConfig, fetchImpl: typeof fetch = fetch): Promise<Record<OAuthProvider, boolean>> {
  try {
    const res = await fetchImpl(`${config.url}/auth/v1/settings`, { headers: { apikey: config.anonKey } });
    if (!res.ok) return { google: false, apple: false };
    const body = (await res.json()) as { external?: Partial<Record<OAuthProvider, boolean>> };
    return { google: !!body.external?.google, apple: !!body.external?.apple };
  } catch {
    return { google: false, apple: false };
  }
}

/** Web: redirects the browser to Google; Supabase sends the user back to `redirectTo` with a code. */
export async function startOAuth(client: SupabaseClient, provider: OAuthProvider, redirectTo: string): Promise<Result> {
  const { error } = await client.auth.signInWithOAuth({ provider, options: { redirectTo } });
  return error ? { ok: false, error: friendlyAuthError(error) } : { ok: true };
}

/** Mobile: returns the provider URL to open in an in-app browser session. */
export async function getOAuthUrl(client: SupabaseClient, provider: OAuthProvider, redirectTo: string): Promise<Result & { url?: string }> {
  const { data, error } = await client.auth.signInWithOAuth({ provider, options: { redirectTo, skipBrowserRedirect: true } });
  if (error || !data.url) return { ok: false, error: friendlyAuthError(error ?? undefined) };
  return { ok: true, url: data.url };
}

/** Reads `code` or an error from the URL the provider sent the user back to. */
export function parseAuthRedirect(url: string): { code?: string; error?: string } {
  try {
    const u = new URL(url);
    const params = new URLSearchParams(u.search);
    new URLSearchParams(u.hash.replace(/^#/, '')).forEach((v, k) => params.set(k, v));
    const desc = params.get('error_description') ?? params.get('error');
    if (desc) return { error: /cancel|denied/i.test(desc) ? 'Sign-in was cancelled.' : 'Sign-in didn’t complete. Please try again.' };
    const code = params.get('code');
    return code ? { code } : { error: 'Sign-in didn’t complete. Please try again.' };
  } catch {
    return { error: 'Sign-in didn’t complete. Please try again.' };
  }
}

/** Whether this sign-in created the account (first sign-in within a few minutes of creation). */
export function isNewAccount(user: { created_at?: string; last_sign_in_at?: string | null } | null | undefined, now = Date.now()): boolean {
  if (!user?.created_at) return false;
  return now - Date.parse(user.created_at) < 10 * 60 * 1000;
}
