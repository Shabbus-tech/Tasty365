import type { SupabaseClient } from '@supabase/supabase-js';
import { FREE, FREE_LIMITS, PLANS, type Entitlement, type PlanId } from '@tasty365/core';
import type { Result } from './auth';
import { friendlyDataError } from './errors';

interface SubscriptionRow {
  plan: PlanId | null;
  status: 'active' | 'grace_period' | 'cancelled' | 'expired' | 'billing_issue';
  store: string | null;
  expires_at: string | null;
  will_renew: boolean;
}

/** Same rule as public.is_premium() in the database. */
export function entitlementFromRow(row: SubscriptionRow | null, now = Date.now()): Entitlement {
  if (!row) return FREE;
  const paidUp = ['active', 'grace_period', 'cancelled', 'billing_issue'].includes(row.status);
  const notExpired = !row.expires_at || Date.parse(row.expires_at) > now;
  if (!paidUp || !notExpired) return FREE;
  return { premium: true, plan: row.plan, expiresAt: row.expires_at, willRenew: row.will_renew, store: row.store };
}

/**
 * Whether the free testing period is on (everyone gets Premium). Readable while signed out.
 * Any error (e.g. the setting doesn't exist yet) counts as off, so nothing is unlocked by accident.
 */
export async function isFreeTestingPeriod(client: SupabaseClient): Promise<boolean> {
  const { data, error } = await client.from('app_settings').select('everyone_premium').maybeSingle();
  return !error && (data as { everyone_premium?: boolean } | null)?.everyone_premium === true;
}

/** The signed-in user's plan. Falls back to Free if it can't be read (limits are enforced server-side anyway). */
export async function getMyEntitlement(client: SupabaseClient): Promise<Entitlement> {
  const { data, error } = await client.from('subscriptions').select('plan, status, store, expires_at, will_renew').maybeSingle();
  if (error) return FREE;
  return entitlementFromRow(data as SubscriptionRow | null);
}

export async function joinPremiumWaitlist(client: SupabaseClient, plan: PlanId, source: string): Promise<Result> {
  if (!PLANS.some((p) => p.id === plan)) return { ok: false, error: 'Unknown plan.' };
  const { data } = await client.auth.getUser();
  if (!data.user) return { ok: false, error: 'Please sign in to join the waitlist.' };
  const { error } = await client.from('premium_waitlist').upsert({ plan, source: source.slice(0, 40) }, { onConflict: 'user_id' });
  // user_id is filled in by the database (default auth.uid()); clients may only write plan and source.
  return error ? { ok: false, error: friendlyDataError(error, 'Could not join the waitlist. Please try again.') } : { ok: true };
}

export async function getWaitlistPlan(client: SupabaseClient): Promise<PlanId | null> {
  const { data } = await client.from('premium_waitlist').select('plan').maybeSingle();
  return (data as { plan: PlanId | null } | null)?.plan ?? null;
}

export const LIMIT_MESSAGES = {
  saves: `You’ve reached the free limit of ${FREE_LIMITS.savedRecipes} saved recipes. Premium saves unlimited recipes.`,
  plan_ahead: `The free plan covers today and the next ${FREE_LIMITS.planDaysAhead} days. Premium plans the whole week and beyond.`,
} as const;

// ---------------------------------------------------------------------------
// RevenueCat webhook (runs on the server with the service-role key)
// ---------------------------------------------------------------------------

/** Constant-time string comparison for the webhook secret. */
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export interface WebhookOutcome {
  status: number;
  body: { result?: string; error?: string };
}

/**
 * Validates a RevenueCat webhook call and applies the event. RevenueCat is configured
 * to send `Authorization: Bearer <secret>`; non-2xx responses make it retry.
 */
export async function handleRevenueCatWebhook(input: {
  authorization: string | null;
  body: unknown;
  secret: string | undefined;
  applyEvent: (event: Record<string, unknown>) => Promise<{ result?: string; error?: string }>;
}): Promise<WebhookOutcome> {
  if (!input.secret) return { status: 503, body: { error: 'Webhook not configured' } };
  if (!input.authorization || !safeEqual(input.authorization, `Bearer ${input.secret}`)) return { status: 401, body: { error: 'Unauthorized' } };
  const event = (input.body as { event?: Record<string, unknown> } | null)?.event;
  if (!event || typeof event.id !== 'string' || typeof event.type !== 'string') return { status: 400, body: { error: 'Malformed event' } };
  const r = await input.applyEvent(event);
  if (r.error) return { status: 500, body: { error: 'Could not apply event' } };
  return { status: 200, body: { result: r.result } };
}
