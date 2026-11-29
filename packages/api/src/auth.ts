import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'zod';

export const emailSchema = z.string().trim().toLowerCase().pipe(z.email({ message: 'Please enter a valid email address.' }));
export const otpSchema = z.string().trim().regex(/^\d{6,10}$/, 'Enter the code from your email.');

export type Result = { ok: true } | { ok: false; error: string };

const fail = (error: string): Result => ({ ok: false, error });

/** Map Supabase auth errors to friendly, non-technical messages. */
export function friendlyAuthError(message: string | undefined): string {
  const m = (message ?? '').toLowerCase();
  if (m.includes('rate limit') || m.includes('only request this after')) return 'Too many attempts. Please wait a minute and try again.';
  if (m.includes('expired') || m.includes('invalid')) return 'That code is incorrect or has expired. Request a new one.';
  if (m.includes('fetch') || m.includes('network')) return 'Could not reach the server. Check your connection.';
  return 'Something went wrong. Please try again.';
}

/** Step 1 of email sign-in: send a one-time code (creates the account if new). */
export async function sendEmailCode(client: SupabaseClient, email: string, emailRedirectTo?: string): Promise<Result> {
  const parsed = emailSchema.safeParse(email);
  if (!parsed.success) return fail(parsed.error.issues[0]!.message);
  const { error } = await client.auth.signInWithOtp({
    email: parsed.data,
    options: { shouldCreateUser: true, emailRedirectTo },
  });
  return error ? fail(friendlyAuthError(error.message)) : { ok: true };
}

/** Step 2 of email sign-in: verify the code. */
export async function verifyEmailCode(client: SupabaseClient, email: string, code: string): Promise<Result> {
  const e = emailSchema.safeParse(email);
  const c = otpSchema.safeParse(code);
  if (!e.success) return fail(e.error.issues[0]!.message);
  if (!c.success) return fail(c.error.issues[0]!.message);
  const { error } = await client.auth.verifyOtp({ email: e.data, token: c.data, type: 'email' });
  return error ? fail(friendlyAuthError(error.message)) : { ok: true };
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
  return fail(friendlyAuthError(error.message));
}

export async function signOut(client: SupabaseClient): Promise<void> {
  await client.auth.signOut();
}

/** Permanently delete the signed-in user's account and data, then sign out locally. */
export async function deleteMyAccount(client: SupabaseClient): Promise<Result> {
  const { error } = await client.rpc('delete_my_account');
  if (error) return fail('We could not delete your account. Please try again or contact support.');
  await client.auth.signOut({ scope: 'local' });
  return { ok: true };
}
