"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarPlus, CheckCircle2 } from "lucide-react";
import { addPlanEntries, logCooked } from "@tasty365/api";
import { MEAL_TYPE_LABELS, addDays, formatDay, localDateKey, type MealType, type Recipe } from "@tasty365/core";
import { Paywall } from "@/components/premium/paywall";
import { Button, Notice } from "@/components/ui";
import { getSupabase } from "@/lib/supabase";
import { useAccount } from "@/lib/use-account";

/** "Add to planner" and "I cooked this" on the recipe page (signed-in users). */
export function RecipeActions({ recipe }: { recipe: Recipe }) {
  const { state } = useAccount();
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState<string | null>(null);
  const [meal, setMeal] = useState<MealType>(recipe.mealTypes.includes("dinner") ? "dinner" : recipe.mealTypes[0]!);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "info" | "error"; text: string; link?: boolean } | null>(null);
  const [paywall, setPaywall] = useState(false);
  const [cooked, setCooked] = useState(false);

  if (state.status !== "signed_in") {
    return (
      <Link href={`/login?next=/recipes/${recipe.slug}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-4 text-sm font-semibold text-primary ring-1 ring-border hover:bg-surface-muted press-3d shadow-sm hover:shadow-md active:shadow-pressed">
        <CalendarPlus size={18} aria-hidden /> Sign in to plan
      </Link>
    );
  }
  const household = state.profile?.household_size ?? recipe.servings;
  const today = localDateKey(new Date());
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i));
  const chosenDate = date ?? today;

  async function addToPlan() {
    setBusy(true);
    setMessage(null);
    const r = await addPlanEntries(getSupabase()!, [{ date: chosenDate, mealType: meal, recipeSlug: recipe.slug, servings: household }]);
    setBusy(false);
    if (!r.ok && r.limit) return setPaywall(true);
    if (!r.ok) return setMessage({ tone: "error", text: r.error });
    setOpen(false);
    setMessage({ tone: "info", text: `Added to ${MEAL_TYPE_LABELS[meal].toLowerCase()} on ${chosenDate === today ? "today" : formatDay(chosenDate, { weekday: "long" })}.`, link: true });
  }

  async function markCooked() {
    setBusy(true);
    const r = await logCooked(getSupabase()!, recipe.slug);
    setBusy(false);
    if (!r.ok) return setMessage({ tone: "error", text: r.error });
    setCooked(true);
  }

  return (
    <div className="w-full space-y-3">
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="plan-form">
          <CalendarPlus size={18} aria-hidden /> Add to planner
        </Button>
        {cooked ? (
          <span className="inline-flex min-h-11 items-center gap-2 rounded-full bg-fresh/10 px-4 text-sm font-semibold text-fresh">
            <CheckCircle2 size={18} aria-hidden /> Cooked today
            <Link href="/journey" className="font-semibold underline">See your journey</Link>
          </span>
        ) : (
          <Button variant="secondary" onClick={markCooked} disabled={busy}>
            <CheckCircle2 size={18} aria-hidden /> I cooked this
          </Button>
        )}
      </div>
      {open && (
        <div id="plan-form" className="space-y-3 rounded-2xl bg-surface-muted p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Day</span>
              <select value={chosenDate} onChange={(e) => setDate(e.target.value)} className="w-full rounded-xl border border-border bg-surface px-3 py-2">
                {days.map((d, i) => (
                  <option key={d} value={d}>{i === 0 ? "Today" : i === 1 ? "Tomorrow" : formatDay(d, { weekday: "long" })}</option>
                ))}
              </select>
            </label>
            <label className="block space-y-1 text-sm">
              <span className="font-medium">Meal</span>
              <select value={meal} onChange={(e) => setMeal(e.target.value as MealType)} className="w-full rounded-xl border border-border bg-surface px-3 py-2">
                {(["breakfast", "lunch", "dinner", "snack"] as MealType[]).map((m) => (
                  <option key={m} value={m}>{MEAL_TYPE_LABELS[m]}</option>
                ))}
              </select>
            </label>
          </div>
          <p className="text-xs text-text-muted">For {household} {household === 1 ? "person" : "people"} (your household size).</p>
          <Button onClick={addToPlan} disabled={busy}>{busy ? "Adding…" : "Add to plan"}</Button>
        </div>
      )}
      {message && (
        <Notice tone={message.tone}>
          {message.text}
          {message.link && (
            <>
              {" "}
              <Link href="/planner" className="font-semibold underline">Open planner</Link>
            </>
          )}
        </Notice>
      )}
      {paywall && <Paywall reason="plan_ahead" onClose={() => setPaywall(false)} />}
    </div>
  );
}
