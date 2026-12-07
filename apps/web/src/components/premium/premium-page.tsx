"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, Crown } from "lucide-react";
import { getWaitlistPlan, joinPremiumWaitlist } from "@tasty365/api";
import { PLANS, PREMIUM_BENEFITS, brand, planBillingNote, type PlanId } from "@tasty365/core";
import { Button, Notice } from "@/components/ui";
import { getSupabase } from "@/lib/supabase";
import { useAccount } from "@/lib/use-account";
import { useEntitlement } from "@/lib/use-entitlement";

/** Payments go live per platform; until then the page validates demand with a waitlist. */
const PAYMENTS_LIVE = process.env.NEXT_PUBLIC_PAYMENTS_LIVE === "true";

const STORE_NAMES: Record<string, string> = { app_store: "the App Store", play_store: "Google Play", stripe: "the web", razorpay: "the web" };

export function PremiumPage() {
  const { state } = useAccount();
  const { loading, entitlement } = useEntitlement();
  const [plan, setPlan] = useState<PlanId>("annual");
  const [joined, setJoined] = useState<PlanId | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const signedIn = state.status === "signed_in";

  useEffect(() => {
    const supabase = getSupabase();
    if (!signedIn || !supabase) return;
    let live = true;
    getWaitlistPlan(supabase).then((p) => {
      if (!live || !p) return;
      setJoined(p);
      setPlan(p);
    });
    return () => {
      live = false;
    };
  }, [signedIn]);

  async function join() {
    setBusy(true);
    setError(null);
    const from = new URLSearchParams(window.location.search).get("from") ?? "premium_page";
    const r = await joinPremiumWaitlist(getSupabase()!, plan, from);
    setBusy(false);
    if (r.ok) setJoined(plan);
    else setError(r.error);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <header className="space-y-4 text-center">
        <Image src="/brand/mark.png" alt="" width={72} height={72} className="mx-auto h-18 w-18" />
        <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-sm font-semibold text-accent-text">
          <Crown size={16} aria-hidden /> {brand.name} Premium
        </p>
        <h1 className="text-4xl text-text md:text-5xl">Plan your whole week, effortlessly</h1>
        <p className="text-text-muted">Personal weekly meal plans, unlimited saved recipes and nutrition filters — for less than a cup of chai a week.</p>
      </header>

      {entitlement.freeDuringTesting && (
        <section className="space-y-2 rounded-xl bg-secondary-soft p-6 text-center" aria-label="Free during testing">
          <p className="text-lg font-semibold text-primary">Everything is free while {brand.name} is in testing 🎉</p>
          <p className="text-sm text-text-muted">
            All Premium features are unlocked for everyone — no payment or card needed. The prices below will apply only after launch, and we’ll tell you well before anything changes.
          </p>
        </section>
      )}

      {loading ? null : entitlement.premium && !entitlement.freeDuringTesting ? (
        <section className="space-y-2 rounded-xl bg-secondary-soft p-6 text-center">
          <p className="text-lg font-semibold text-primary">You’re on Premium 🎉</p>
          <p className="text-sm text-text-muted">
            {entitlement.plan ? `${PLANS.find((p) => p.id === entitlement.plan)?.label} plan. ` : ""}
            {entitlement.expiresAt &&
              `${entitlement.willRenew ? "Renews" : "Active until"} ${new Date(entitlement.expiresAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}. `}
            {entitlement.store && STORE_NAMES[entitlement.store] && `Manage your subscription in ${STORE_NAMES[entitlement.store]}.`}
          </p>
        </section>
      ) : (
        <>
          <section aria-labelledby="plans" className="space-y-4">
            <h2 id="plans" className="sr-only">
              Plans
            </h2>
            <div role="radiogroup" aria-label="Choose a plan" className="grid gap-3 sm:grid-cols-3">
              {PLANS.map((p) => {
                const selected = plan === p.id;
                return (
                  <button
                    key={p.id}
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setPlan(p.id)}
                    className={`relative rounded-xl p-5 text-left ring-1 transition-colors ${selected ? "bg-secondary-soft ring-2 ring-primary" : "bg-surface ring-border hover:ring-text-subtle"}`}
                  >
                    {p.id === "annual" && (
                      <span className="absolute -top-3 right-4 rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold text-on-accent">Best value</span>
                    )}
                    <span className="block font-semibold">{p.label}</span>
                    <span className="mt-1 block text-2xl font-bold">₹{p.priceInr}</span>
                    <span className="block text-sm text-text-muted">
                      {planBillingNote(p.id)}
                    </span>
                  </button>
                );
              })}
            </div>

            {error && <Notice tone="error">{error}</Notice>}

            {PAYMENTS_LIVE ? (
              <Notice>Premium can be bought in the {brand.name} app on Android and iPhone.</Notice>
            ) : !signedIn ? (
              <Link
                href="/login?next=/premium"
                className="flex min-h-12 w-full items-center justify-center rounded-full bg-primary text-sm font-semibold text-on-primary hover:bg-primary-pressed press-3d shadow-sm hover:shadow-md active:shadow-pressed"
              >
                Sign in to join the Premium waitlist
              </Link>
            ) : joined === plan ? (
              <p role="status" className="flex items-center justify-center gap-2 rounded-xl bg-secondary-soft p-4 font-semibold text-primary">
                <Check size={18} aria-hidden /> You’re on the waitlist for the {PLANS.find((p) => p.id === plan)?.label.toLowerCase()} plan. We’ll email you when Premium launches.
              </p>
            ) : (
              <Button className="w-full !min-h-12" onClick={join} disabled={busy}>
                {busy ? "Joining…" : joined ? "Switch my waitlist plan" : "Join the Premium waitlist"}
              </Button>
            )}
            {!PAYMENTS_LIVE && (
              <p className="text-center text-xs text-text-subtle">Premium is launching soon. Joining the waitlist is free and doesn’t commit you to anything.</p>
            )}
          </section>
        </>
      )}

      <section aria-labelledby="compare" className="space-y-3">
        <h2 id="compare" className="text-xl font-bold">
          Free vs Premium
        </h2>
        <div className="overflow-hidden rounded-xl ring-1 ring-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-muted">
              <tr>
                <th scope="col" className="p-3 font-semibold">Feature</th>
                <th scope="col" className="p-3 font-semibold">Free</th>
                <th scope="col" className="p-3 font-semibold text-primary">Premium</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <tr>
                <td className="p-3">Daily picks, recipes, nutrition, grocery list, cooking mode</td>
                <td className="p-3">✓</td>
                <td className="p-3">✓</td>
              </tr>
              {PREMIUM_BENEFITS.map((b) => (
                <tr key={b.feature}>
                  <td className="p-3">{b.title}</td>
                  <td className="p-3 text-text-muted">{b.free}</td>
                  <td className="p-3 font-semibold text-fresh">✓</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
