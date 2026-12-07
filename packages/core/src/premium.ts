import { addDays } from './planner';

/**
 * Free vs Premium (blueprint §14). Limits are enforced again in the database
 * (supabase/migrations/*_premium.sql) — the apps only use these to explain them.
 * Keep the numbers here and in the migration in sync (tested).
 */

export const PLANS = [
  { id: 'monthly', label: 'Monthly', priceInr: 99, months: 1, productId: 'tasty365_premium_monthly' },
  { id: 'quarterly', label: 'Quarterly', priceInr: 249, months: 3, productId: 'tasty365_premium_quarterly' },
  { id: 'annual', label: 'Annual', priceInr: 799, months: 12, productId: 'tasty365_premium_annual' },
] as const;
export type PlanId = (typeof PLANS)[number]['id'];

export const FREE_LIMITS = {
  /** Saved recipes on the free plan. */
  savedRecipes: 10,
  /** Free users can plan today plus this many days ahead. */
  planDaysAhead: 2,
} as const;

export type PremiumFeature = 'unlimited_saves' | 'full_week_planning' | 'fill_week' | 'nutrition_filters' | 'ad_free';

export const PREMIUM_BENEFITS: { feature: PremiumFeature; title: string; free: string }[] = [
  { feature: 'full_week_planning', title: 'Plan the whole week, and weeks ahead', free: `Today + ${FREE_LIMITS.planDaysAhead} days` },
  { feature: 'fill_week', title: 'Fill my week automatically with personal picks', free: 'Add meals one by one' },
  { feature: 'unlimited_saves', title: 'Save unlimited recipes', free: `Up to ${FREE_LIMITS.savedRecipes}` },
  { feature: 'nutrition_filters', title: 'Filter by nutrition goals (high protein, high fibre…)', free: 'Diet, meal, time and cuisine filters' },
  { feature: 'ad_free', title: 'No ads, ever', free: 'Occasional, clearly labelled ads (later)' },
];

export interface Entitlement {
  premium: boolean;
  plan?: PlanId | null;
  expiresAt?: string | null;
  willRenew?: boolean;
  store?: string | null;
  /** Premium features unlocked for everyone during the free testing period (not a purchase). */
  freeDuringTesting?: boolean;
}
export const FREE: Entitlement = { premium: false };
/** Everyone's entitlement while the free testing period is switched on (app_settings.everyone_premium). */
export const TESTING_PERIOD: Entitlement = { premium: true, freeDuringTesting: true };

/** Monthly equivalent and saving vs paying monthly, for the paywall. */
export function planValue(id: PlanId): { perMonth: number; savingPct: number } {
  const plan = PLANS.find((p) => p.id === id)!;
  const monthly = PLANS[0].priceInr;
  const perMonth = Math.round(plan.priceInr / plan.months);
  return { perMonth, savingPct: Math.round((1 - plan.priceInr / (monthly * plan.months)) * 100) };
}

/**
 * Honest price wording: a per-month figure for a longer plan always says how it is billed,
 * and teasers show the real amounts someone pays (consumer-protection and store rules).
 */
export function planBillingNote(id: PlanId): string {
  const plan = PLANS.find((p) => p.id === id)!;
  if (plan.months === 1) return 'per month';
  const v = planValue(id);
  const every = plan.months === 12 ? 'billed yearly' : `billed every ${plan.months} months`;
  return `₹${v.perMonth}/month, ${every} · save ${v.savingPct}%`;
}

/** Short price line for upgrade prompts, e.g. "₹99/month or ₹799/year". */
export function priceSummary(): string {
  const monthly = PLANS.find((p) => p.id === 'monthly')!;
  const annual = PLANS.find((p) => p.id === 'annual')!;
  return `₹${monthly.priceInr}/month or ₹${annual.priceInr}/year`;
}

export const canSaveMore = (savedCount: number, e: Entitlement) => e.premium || savedCount < FREE_LIMITS.savedRecipes;

/** Free users may plan from the past up to today + planDaysAhead. */
export const lastPlannableDate = (today: string, e: Entitlement): string | null => (e.premium ? null : addDays(today, FREE_LIMITS.planDaysAhead));
export const canPlanDate = (date: string, today: string, e: Entitlement) => {
  const last = lastPlannableDate(today, e);
  return last === null || date <= last;
};

export const hasFeature = (f: PremiumFeature, e: Entitlement) => e.premium || !['fill_week', 'nutrition_filters', 'unlimited_saves', 'full_week_planning', 'ad_free'].includes(f);

/** Why a paywall was shown — selects the headline. */
export type PaywallReason = 'saves' | 'plan_ahead' | 'fill_week' | 'nutrition_filters' | 'browse';
export const PAYWALL_HEADLINES: Record<PaywallReason, string> = {
  saves: `You’ve saved ${FREE_LIMITS.savedRecipes} recipes — the free limit`,
  plan_ahead: 'Plan your whole week with Premium',
  fill_week: 'Let us fill your week with Premium',
  nutrition_filters: 'Nutrition filters are a Premium feature',
  browse: 'Tasty365 Premium',
};

/** Where a store subscription is managed or cancelled (only the store can do it). */
export const STORE_MANAGEMENT: Partial<Record<string, { name: string; url: string }>> = {
  app_store: { name: 'the App Store', url: 'https://apps.apple.com/account/subscriptions' },
  play_store: { name: 'Google Play', url: 'https://play.google.com/store/account/subscriptions' },
};

export interface SubscriptionSummary {
  status: string;
  details: string[];
  /** Link to the store's subscription page, when the store manages it. */
  manage?: { label: string; url: string };
}

const longDate = (iso: string) =>
  new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' }).format(new Date(iso));

/** Plain-language description of the user's plan for the profile screen (no invented details). */
export function subscriptionSummary(e: Entitlement): SubscriptionSummary {
  if (e.freeDuringTesting)
    return { status: 'Premium — free during testing', details: ['Every Premium feature is free while we test the app. Nothing is charged, and no payment details are needed.'] };
  if (!e.premium)
    return {
      status: 'Free',
      details: [`Save up to ${FREE_LIMITS.savedRecipes} recipes`, `Plan today and the next ${FREE_LIMITS.planDaysAhead} days`],
    };
  const plan = PLANS.find((p) => p.id === e.plan);
  const details: string[] = [];
  if (e.expiresAt) details.push(e.willRenew ? `Renews on ${longDate(e.expiresAt)}` : `Ends on ${longDate(e.expiresAt)}. You won’t be charged again.`);
  const store = e.store ? STORE_MANAGEMENT[e.store] : undefined;
  if (store) details.push(`Bought through ${store.name}. Change or cancel it there.`);
  return {
    status: plan ? `Premium · ${plan.label}` : 'Premium',
    details,
    ...(store ? { manage: { label: `Manage in ${store.name.replace(/^the /, '')}`, url: store.url } } : {}),
  };
}
