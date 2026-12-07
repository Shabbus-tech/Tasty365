"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Download, Heart, NotebookPen, Trophy } from "lucide-react";
import { deleteMyAccount, exportMyData, signOut } from "@tasty365/api";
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
  localDateKey,
  profileFromRow,
  subscriptionSummary,
  type ProfileRow,
} from "@tasty365/core";
import type { ReactNode } from "react";
import { Button, NotConfigured, Notice, Spinner } from "@/components/ui";
import { getSupabase } from "@/lib/supabase";
import { useAccount } from "@/lib/use-account";
import { useEntitlement } from "@/lib/use-entitlement";
import { FamilyEditor } from "./family-editor";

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
          <Link href="/login?next=/profile" className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-on-primary hover:bg-primary-pressed">
            Sign in or create account
          </Link>
        </section>
      )}
      {state.status === "signed_in" && <SignedIn email={state.session.user.email ?? ""} profileRow={state.profile} />}

      <nav aria-label="More" className="divide-y divide-border border-y border-border">
        <Link href="/saved" className="flex items-center gap-3 p-4 font-medium hover:bg-surface-muted">
          <Heart size={20} className="text-primary" aria-hidden /> Saved recipes
        </Link>
        <Link href="/diary" className="flex items-center gap-3 p-4 font-medium hover:bg-surface-muted">
          <NotebookPen size={20} className="text-primary" aria-hidden /> Food diary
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

const SECTIONS = [
  ["account", "Account"],
  ["plan", "Plan"],
  ["preferences", "Food preferences"],
  ["family", "Family"],
  ["data", "Your data"],
] as const;

function SignedIn({ email, profileRow }: { email: string; profileRow: ProfileRow | null }) {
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
      <nav aria-label="Profile sections" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {SECTIONS.map(([id, label]) => (
          <a key={id} href={`#${id}`} className="shrink-0 rounded-full bg-surface px-4 py-2 text-sm font-medium ring-1 ring-border hover:ring-text-subtle">
            {label}
          </a>
        ))}
      </nav>

      <section id="account" aria-labelledby="account-heading" className="scroll-mt-24 space-y-4 rounded-3xl bg-surface-muted p-6 md:p-7">
        <h2 id="account-heading" className="sr-only">Account</h2>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-text-muted">Signed in as</p>
            <p className="font-semibold">{email}</p>
            {p?.displayName && <p className="text-sm text-text-muted">We call you {p.displayName}</p>}
          </div>
          <Button variant="secondary" onClick={async () => { await signOut(supabase); router.replace("/"); }}>
            Sign out
          </Button>
        </div>
      </section>

      <PlanCard />

      <section id="preferences" aria-labelledby="prefs-heading" className="scroll-mt-24 space-y-5 rounded-3xl bg-surface-muted p-6 md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="prefs-heading" className="text-xl font-bold">Food preferences</h2>
          {!onboarded && (
            <Link href="/onboarding" className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-primary hover:bg-surface">
              Set up now
            </Link>
          )}
        </div>
        {p && onboarded ? (
          <div className="grid gap-4 md:grid-cols-2">
            <PrefGroup title="Diet & allergies" step="diet" edit="Edit diet">
              <Pref label="Diet">{dietsLabel(p.diets)}</Pref>
              <Pref label="Allergies">{list([...p.allergies.map((a) => ALLERGEN_LABELS[a]), ...p.customAllergies])}</Pref>
            </PrefGroup>
            <PrefGroup title="Cuisines" step="cuisines" edit="Edit cuisines">
              <Pref label="Favourites">{p.cuisines.length === CUISINES.length ? "All cuisines" : list(p.cuisines.map((c) => CUISINE_LABELS[c]))}</Pref>
              <Pref label="Skip">{p.avoidCuisines.length ? list(p.avoidCuisines.map((c) => CUISINE_LABELS[c])) : "None"}</Pref>
            </PrefGroup>
            <PrefGroup title="Goals" step="goals" edit="Edit goals">
              <Pref label="Main focus">{p.foodFocuses.length ? p.foodFocuses.map((f) => FOOD_FOCUS_LABELS[f]).join(", ") : "Not set"}</Pref>
              <Pref label="Goals">{list(p.goals.map((g) => GOAL_LABELS[g]))}</Pref>
            </PrefGroup>
            <PrefGroup title="Your kitchen" step="household" edit="Edit kitchen">
              <Pref label="Household">{p.householdSize} {p.householdSize === 1 ? "person" : "people"}</Pref>
              <Pref label="Cooking time">{COOKING_TIME_LABELS[p.cookingTime]}</Pref>
              <Pref label="Budget">{BUDGET_LABELS[p.budget].label}</Pref>
              <Pref label="Dislikes">{list(p.dislikedIngredients)}</Pref>
              <Pref label="Cooking skill">{p.cookingSkill ? COOKING_SKILL_LABELS[p.cookingSkill].label : "Not set"}</Pref>
              <Pref label="Equipment">{p.kitchenEquipment.length ? list(p.kitchenEquipment.map((e) => EQUIPMENT_LABELS[e])) : "Not set"}</Pref>
              <Pref label="Spice level">{p.spiceLevel ? SPICE_LABELS[p.spiceLevel] : "Not set"}</Pref>
            </PrefGroup>
          </div>
        ) : (
          <p className="text-text-muted">Tell us how you eat so we can filter recipes for you.</p>
        )}
      </section>

      {profileRow && onboarded && <FamilyEditor profile={profileRow} />}

      <section id="data" aria-labelledby="data-heading" className="scroll-mt-24 space-y-4 rounded-3xl bg-surface-muted p-6 md:p-7">
        <h2 id="data-heading" className="text-xl font-bold">Your data</h2>
        <DownloadData />
      </section>

      <section className="space-y-4 rounded-3xl bg-surface p-6 ring-1 ring-danger/30 md:p-7">
        <h2 className="text-lg font-bold">Delete account</h2>
        <p className="text-sm text-text-muted">
          Permanently deletes your account and all your data, including preferences, family members and allergy information. This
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
  const summary = subscriptionSummary(entitlement);
  return (
    <section id="plan" aria-labelledby="plan-heading" className="scroll-mt-24 space-y-3 rounded-3xl bg-surface-muted p-6 md:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="plan-heading" className="text-sm font-normal text-text-muted">Your plan</h2>
          <p className="text-lg font-semibold">{loading ? "Checking…" : summary.status}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {summary.manage && (
            <a href={summary.manage.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-on-primary hover:bg-primary-pressed">
              {summary.manage.label}
            </a>
          )}
          <Link href="/premium" className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold text-primary ring-1 ring-border hover:bg-surface">
            {entitlement.premium && !entitlement.freeDuringTesting ? "What’s included" : "See Premium"}
          </Link>
        </div>
      </div>
      {!loading && summary.details.length > 0 && (
        <ul className="space-y-1 text-sm text-text-muted">
          {summary.details.map((d) => <li key={d}>{d}</li>)}
        </ul>
      )}
    </section>
  );
}

function PrefGroup({ title, step, edit, children }: { title: string; step: string; edit: string; children: ReactNode }) {
  return (
    <div className="space-y-3 rounded-2xl bg-surface p-5 ring-1 ring-border">
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold">{title}</h3>
        <Link href={`/onboarding?step=${step}`} aria-label={edit} className="inline-flex min-h-10 items-center rounded-full px-3 text-sm font-semibold text-primary hover:bg-surface-muted">
          Edit
        </Link>
      </div>
      <dl className="grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[max-content_1fr]">{children}</dl>
    </div>
  );
}

function Pref({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-text-muted">{label}</dt>
      <dd>{children}</dd>
    </>
  );
}

/** A copy of everything stored about the user, as a JSON file (DPDP Act right to access). */
function DownloadData() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "info" | "error"; text: string } | null>(null);
  return (
    <div className="space-y-3">
      <p className="text-sm text-text-muted">
        Download a copy of everything we store about you: your profile, family members, saved recipes and collections, meal plans,
        grocery lists, food diary and cooking history.
      </p>
      <Button
        variant="secondary"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setMessage(null);
          const r = await exportMyData(getSupabase()!);
          setBusy(false);
          if (!r.ok) return setMessage({ tone: "error", text: r.error });
          const url = URL.createObjectURL(new Blob([JSON.stringify(r.data, null, 2)], { type: "application/json" }));
          const a = document.createElement("a");
          a.href = url;
          a.download = `my-data-${localDateKey(new Date())}.json`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          setMessage({ tone: "info", text: "Your data has been downloaded." });
        }}
      >
        <Download size={16} aria-hidden /> {busy ? "Preparing…" : "Download my data"}
      </Button>
      {message && (message.tone === "error" ? <Notice tone="error">{message.text}</Notice> : <p role="status" className="text-sm">{message.text}</p>)}
    </div>
  );
}
