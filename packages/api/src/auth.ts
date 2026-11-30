import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { friendlyAuthError, friendlyDataError, retryAfterSeconds } from './errors';

export { friendlyAuthError } from './errors';

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email({ message: 'Please enter a valid email address.' }));
export const otpSchema = z.string().trim().regex(/^\d{6,10}$/, 'Enter the code from your email.');

export type Result = { ok: true } | { ok: false; error: string; retryAfterSeconds?: number; limit?: 'saves' | 'plan_ahead' };

const fail = (error: string): Result => ({ ok: false, error });

/** Step 1 of email sign-in: send a one-time code (creates the account if new). */
export async function sendEmailCode(client: SupabaseClient, email: string, emailRedirectTo?: string): Promise<Result> {
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) return fail(parsed.error.issues[0]!.message);
  const { error } = await client.auth.signInWithOtp({
    email: parsed.data,
    options: { shouldCreateUser: true, emailRedirectTo },
  });
  if (!error) return { ok: true };
  return { ok: false, error: friendlyAuthError(error), retryAfterSeconds: retryAfterSeconds(error) };
}

/** Step 2 of email sign-in: verify the code. */
export async function verifyEmailCode(client: SupabaseClient, email: string, code: string): Promise<Result> {
  const e = emailSchema.safeParse(email);
  const c = otpSchema.safeParse(code);
  if (!e.success) return fail(e.error.issues[0]!.message);
  if (!c.success) return fail(c.error.issues[0]!.message);
  const { error } = await client.auth.verifyOtp({ email: e.data, token: c.data, type: 'email' });
  return error ? fail(friendlyAuthError(error)) : { ok: true };
}

/**
 * Completes sign-in from the link in the email. The link carries a one-time `code`
 * that only works on the device and browser where sign-in was started (PKCE).
 */
export async function completeEmailLink(client: SupabaseClient, code: string | null | undefined): Promise<Result> {
  if (!code || !/^[\w-]{6,200}$/.test(code)) return fail('This sign-in link is incomplete. Request a new code.');
  const { error } = await client.auth.exchangeCodeForSession(code);
  if (!error) return { ok: true };
  if (/code verifier/i.test(error.message)) {
    return fail('Open the link on the same device and browser where you asked to sign in, or type the code instead.');
  }
  if (/expired|invalid|not found/i.test(error.message)) return fail('This sign-in link has expired or was already used. Request a new one.');
  return fail(friendlyAuthError(error));
}

export async function signOut(client: SupabaseClient): Promise<void> {
  await client.auth.signOut();
}

/** Permanently delete the signed-in user's account and data, then sign out locally. */
export async function deleteMyAccount(client: SupabaseClient): Promise<Result> {
  const { error } = await client.rpc('delete_my_account');
  if (error) return fail(friendlyDataError(error, 'We could not delete your account. Please try again or contact support.'));
  await client.auth.signOut({ scope: 'local' });
  return { ok: true };
}
