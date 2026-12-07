"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Heart, Trophy } from "lucide-react";
import { deleteMyAccount, signOut } from "@tasty365/api";
import {
  ALLERGEN_LABELS,
  BUDGET_LABELS,
  COOKING_SKILL_LABELS,
  COOKING_TIME_LABELS,
  CUISINE_LABELS,
  EQUIPMENT_LABELS,
  FOOD_FOCUS_LABELS,
  GOAL_LABELS,
  SPICE_LABELS,
  CUISINES,
  dietsLabel,
  profileFromRow,
} from "@tasty365/core";
import { Button, NotConfigured, Notice, Spinner } from "@/components/ui";
import { getSupabase } from "@/lib/supabase";
import { useAccount } from "@/lib/use-account";
import { useEntitlement } from "@/lib/use-entitlement";

export function ProfilePanel() {
  const { state } = useAccount();

  return (
    <div className="space-y-8">
      <h1 className="text-4xl text-text md:text-5xl">Profile</h1>
      {state.status === "unconfigured" && <NotConfigured />}
      {state.status === "loading" && <Spinner />}
      {state.status === "error" && <Notice tone="error">{state.message}</Notice>}
      {state.status === "signed_out" && (
        <section className="space-y-4 rounded-3xl bg-surface-muted p-6 md:p-7">
          <h2 className="text-xl font-bold">Personalise your recipes</h2>
          <p className="text-text-muted">Sign in to save your diet, allergies and favourite cuisines.</p>
          <Link href="/login?next=/profile" className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-on-primary hover:bg-primary-pressed press-3d shadow-sm hover:shadow-md active:shadow-pressed">
            Sign in or create account
          </Link>
        </section>
      )}
      {state.status === "signed_in" && <SignedIn email={state.session.user.email ?? ""} profileRow={state.profile} />}

      <nav aria-label="More" className="divide-y divide-border border-y border-border">
        <Link href="/saved" className="flex items-center gap-3 p-4 font-medium hover:bg-surface-muted">
          <Heart size={20} className="text-primary" aria-hidden /> Saved recipes
        </Link>
        <Link href="/journey" className="flex items-center gap-3 p-4 font-medium hover:bg-surface-muted">
          <Trophy size={20} className="text-primary" aria-hidden /> My 365 Journey
        </Link>
        <Link href="/privacy" className="block p-4 text-sm text-text-muted hover:bg-surface-muted">
          Privacy policy
        </Link>
        <Link href="/terms" className="block p-4 text-sm text-text-muted hover:bg-surface-muted">
          Terms of use
        </Link>
      </nav>
    </div>
  );
}

function SignedIn({ email, profileRow }: { email: string; profileRow: Parameters<typeof profileFromRow>[0] | null }) {
  const router = useRouter();
  const supabase = getSupabase()!;
  const [confirming, setConfirming] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const p = profileRow ? profileFromRow(profileRow) : null;
  const onboarded = !!profileRow?.onboarding_completed_at;

  const list = (xs: string[]) => (xs.length ? xs.join(", ") : "None");

  return (
    <>
      <section className="space-y-4 rounded-3xl bg-surface-muted p-6 md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-text-muted">Signed in as</p>
            <p className="font-semibold">{email}</p>
          </div>
          <Button variant="secondary" onClick={async () => { await signOut(supabase); router.replace("/"); }}>
            Sign out
          </Button>
        </div>
      </section>

      <PlanCard />

      <section className="space-y-4 rounded-3xl bg-surface-muted p-6 md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold">Your preferences</h2>
          <Link href="/onboarding" className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-primary hover:bg-surface-muted">
            {onboarded ? "Edit" : "Set up now"}
          </Link>
        </div>
        {p && onboarded ? (
          <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-[max-content_1fr]">
            {p.displayName && (
              <>
                <dt className="text-text-muted">Name</dt>
                <dd>{p.displayName}</dd>
              </>
            )}
            <dt className="text-text-muted">Diet</dt>
            <dd>{dietsLabel(p.diets)}</dd>
            <dt className="text-text-muted">Allergies</dt>
            <dd>{list([...p.allergies.map((a) => ALLERGEN_LABELS[a]), ...p.customAllergies])}</dd>
            <dt className="text-text-muted">Cuisines</dt>
            <dd>{p.cuisines.length === CUISINES.length ? "All cuisines" : list(p.cuisines.map((c) => CUISINE_LABELS[c]))}</dd>
            <dt className="text-text-muted">Cuisines to skip</dt>
            <dd>{p.avoidCuisines.length ? list(p.avoidCuisines.map((c) => CUISINE_LABELS[c])) : "None"}</dd>
            <dt className="text-text-muted">Main focus</dt>
            <dd>{p.foodFocuses.length ? p.foodFocuses.map((f) => FOOD_FOCUS_LABELS[f]).join(", ") : "Not set"}</dd>
            <dt className="text-text-muted">Goals</dt>
            <dd>{list(p.goals.map((g) => GOAL_LABELS[g]))}</dd>
            <dt className="text-text-muted">Household</dt>
            <dd>{p.householdSize} {p.householdSize === 1 ? "person" : "people"}</dd>
            <dt className="text-text-muted">Cooking time</dt>
            <dd>{COOKING_TIME_LABELS[p.cookingTime]}</dd>
            <dt className="text-text-muted">Budget</dt>
            <dd>{BUDGET_LABELS[p.budget].label}</dd>
            <dt className="text-text-muted">Dislikes</dt>
            <dd>{list(p.dislikedIngredients)}</dd>
            <dt className="text-text-muted">Cooking skill</dt>
            <dd>{p.cookingSkill ? COOKING_SKILL_LABELS[p.cookingSkill].label : "Not set"}</dd>
            <dt className="text-text-muted">Equipment</dt>
            <dd>{p.kitchenEquipment.length ? list(p.kitchenEquipment.map((e) => EQUIPMENT_LABELS[e])) : "Not set"}</dd>
            <dt className="text-text-muted">Spice level</dt>
            <dd>{p.spiceLevel ? SPICE_LABELS[p.spiceLevel] : "Not set"}</dd>
          </dl>
        ) : (
          <p className="text-text-muted">Tell us how you eat so we can filter recipes for you.</p>
        )}
      </section>

      <section className="space-y-4 rounded-3xl bg-surface p-6 ring-1 ring-danger/30 md:p-7">
        <h2 className="text-lg font-bold">Delete account</h2>
        <p className="text-sm text-text-muted">
          Permanently deletes your account and all your data, including preferences and allergy information. This
          cannot be undone.
        </p>
        {error && <Notice tone="error">{error}</Notice>}
        {!confirming ? (
          <Button variant="danger-outline" onClick={() => setConfirming(true)}>
            Delete my account
          </Button>
        ) : (
          <div className="space-y-3">
            <label className="block space-y-2">
              <span className="text-sm font-medium">Type DELETE to confirm</span>
              <input
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                className="w-full rounded-xl border border-border px-4 py-3 outline-none focus:border-danger sm:w-64"
              />
            </label>
            <div className="flex gap-3">
              <Button
                variant="danger"
                disabled={confirmText !== "DELETE" || busy}
                onClick={async () => {
                  setBusy(true);
                  const r = await deleteMyAccount(supabase);
                  setBusy(false);
                  if (!r.ok) return setError(r.error);
                  router.replace("/");
                }}
              >
                {busy ? "Deleting…" : "Permanently delete"}
              </Button>
              <Button variant="ghost" onClick={() => { setConfirming(false); setConfirmText(""); }}>
                Cancel
              </Button>
            </div>
          </div>
        )}
      </section>
    </>
  );
}

function PlanCard() {
  const { loading, entitlement } = useEntitlement();
  if (loading) return null;
  return (
    <section className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-surface-muted p-6 md:p-7">
      <div>
        <p className="text-sm text-text-muted">Your plan</p>
        <p className="font-semibold">{entitlement.freeDuringTesting ? "Premium — free during testing 🎉" : entitlement.premium ? "Premium 👑" : "Free"}</p>
      </div>
      <Link href="/premium" className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-primary ring-1 ring-border hover:bg-surface-muted press-3d shadow-sm hover:shadow-md active:shadow-pressed">
        {entitlement.premium && !entitlement.freeDuringTesting ? "Manage" : "See Premium"}
      </Link>
    </section>
  );
}
