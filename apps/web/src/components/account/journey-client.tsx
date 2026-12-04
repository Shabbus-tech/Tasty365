"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Award, CheckCircle2, Flame, Leaf, Lock, Utensils } from "lucide-react";
import { listCookedHistory } from "@tasty365/api";
import { CUISINE_LABELS, JOURNEY_GOAL, addDays, formatDay, journeySummary, localDateKey, type CookedRecord } from "@tasty365/core";
import { INGREDIENTS, getRecipe } from "@tasty365/content";
import { NotConfigured, Notice, Spinner } from "@/components/ui";
import { getSupabase } from "@/lib/supabase";
import { useAccount } from "@/lib/use-account";

export function JourneyClient() {
  const { state } = useAccount();
  if (state.status === "unconfigured") return <NotConfigured />;
  if (state.status === "loading") return <Spinner />;
  if (state.status === "error") return <Notice tone="error">{state.message}</Notice>;
  if (state.status === "signed_out")
    return (
      <div className="space-y-3 rounded-xl bg-surface p-6 ring-1 ring-border">
        <p className="text-text-muted">Sign in to track the meals you cook, your streaks and milestones.</p>
        <Link href="/login?next=/journey" className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-on-primary">Sign in</Link>
      </div>
    );
  return <Journey />;
}

function Stat({ icon, label, value, note }: { icon: React.ReactNode; label: string; value: string; note?: string }) {
  return (
    <div className="rounded-2xl bg-surface p-4 ring-1 ring-border">
      <dt className="flex items-center gap-2 text-sm text-text-muted">{icon}{label}</dt>
      <dd className="mt-1 text-2xl font-bold text-primary">{value}</dd>
      {note && <dd className="text-xs text-text-subtle">{note}</dd>}
    </div>
  );
}

function Journey() {
  const [history, setHistory] = useState<CookedRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const today = localDateKey(new Date());
  useEffect(() => {
    let live = true;
    listCookedHistory(getSupabase()!, addDays(today, -730))
      .then((h) => live && setHistory(h))
      .catch((e: Error) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [today]);

  if (error) return <Notice tone="error">{error}</Notice>;
  if (!history) return <Spinner label="Loading your journey" />;
  const s = journeySummary(history, getRecipe, today);
  const pct = Math.min(100, (s.yearCount / JOURNEY_GOAL) * 100);
  const activeDays = s.days.filter((d) => d.count > 0).length;

  return (
    <div className="space-y-8">
      <section aria-labelledby="year" className="space-y-3 rounded-3xl bg-gradient-to-br from-accent-light/45 via-accent-soft to-surface p-6 ring-1 ring-accent-light/50">
        <h2 id="year" className="text-lg font-semibold">{s.year} so far</h2>
        <p className="text-4xl font-bold text-primary">
          {s.yearCount} <span className="text-lg font-normal text-text-muted">of {JOURNEY_GOAL} home-cooked meals</span>
        </p>
        <div className="h-3 overflow-hidden rounded-full bg-surface" role="progressbar" aria-label="Meals towards 365" aria-valuemin={0} aria-valuemax={JOURNEY_GOAL} aria-valuenow={s.yearCount}>
          <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
        </div>
        {s.total === 0 ? (
          <p className="text-sm text-text-muted">
            Cook any recipe and tap <strong>I cooked this</strong> on the recipe page or at the end of cooking mode. <Link href="/" className="font-semibold text-primary">Find today’s plate</Link>
          </p>
        ) : (
          <p className="text-sm text-text-muted">Based only on meals you log — nothing is estimated.</p>
        )}
      </section>

      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat icon={<Flame size={16} aria-hidden />} label="Current streak" value={`${s.currentStreak} ${s.currentStreak === 1 ? "day" : "days"}`} note={`Best: ${s.longestStreak}`} />
        <Stat icon={<Utensils size={16} aria-hidden />} label="Recipes cooked" value={String(s.distinctRecipes)} note={`${s.total} meals in total`} />
        <Stat icon={<Leaf size={16} aria-hidden />} label="Veg & fruit used" value={String(s.plants.length)} note={s.meatFreeShare === null ? undefined : `${Math.round(s.meatFreeShare * 100)}% meat-free meals`} />
        <Stat icon={<Award size={16} aria-hidden />} label="Average balance" value={s.avgBalance === null ? "—" : `${s.avgBalance}/10`} note={`${s.cuisines.length} ${s.cuisines.length === 1 ? "cuisine" : "cuisines"}`} />
      </dl>

      <section aria-labelledby="calendar" className="space-y-3">
        <h2 id="calendar" className="text-xl font-semibold">Last 12 weeks</h2>
        <div
          role="img"
          aria-label={`Cooked on ${activeDays} of the last 84 days`}
          className="grid w-fit grid-flow-col grid-rows-7 gap-1"
        >
          {s.days.map((d) => (
            <span
              key={d.date}
              title={`${formatDay(d.date)}: ${d.count} ${d.count === 1 ? "meal" : "meals"}`}
              className={`h-4 w-4 rounded-sm md:h-5 md:w-5 ${d.count === 0 ? "bg-surface-muted" : d.count === 1 ? "bg-secondary" : "bg-primary"} ${d.date === today ? "ring-2 ring-accent" : ""}`}
            />
          ))}
        </div>
        <p className="text-xs text-text-subtle">Each square is a day; darker means more meals. Today is outlined.</p>
      </section>

      <section aria-labelledby="milestones" className="space-y-3">
        <h2 id="milestones" className="text-xl font-semibold">Milestones</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {s.milestones.map((m) => (
            <li key={m.id} className={`space-y-2 rounded-2xl p-4 ring-1 ${m.done ? "bg-secondary-soft ring-secondary" : "bg-surface ring-border"}`}>
              <p className="flex items-center gap-2 font-semibold">
                {m.done ? <CheckCircle2 size={18} className="text-primary" aria-hidden /> : <Lock size={16} className="text-text-subtle" aria-hidden />}
                {m.label}
                <span className="sr-only">{m.done ? "(achieved)" : "(not yet)"}</span>
              </p>
              <p className="text-sm text-text-muted">{m.description}</p>
              <div className="h-1.5 overflow-hidden rounded-full bg-surface-muted" aria-hidden>
                <div className="h-full bg-primary" style={{ width: `${(m.progress / m.target) * 100}%` }} />
              </div>
              <p className="text-xs text-text-subtle">{m.progress} / {m.target}</p>
            </li>
          ))}
        </ul>
      </section>

      {s.cuisines.length > 0 && (
        <section aria-labelledby="explored" className="space-y-3">
          <h2 id="explored" className="text-xl font-semibold">Cuisines and produce explored</h2>
          <ul className="flex flex-wrap gap-2" aria-label="Cuisines">
            {s.cuisines.map((c) => <li key={c} className="rounded-full bg-accent-soft px-3 py-1 text-sm font-medium">{CUISINE_LABELS[c]}</li>)}
          </ul>
          <ul className="flex flex-wrap gap-2" aria-label="Vegetables and fruit">
            {s.plants.map((id) => <li key={id} className="rounded-full bg-surface px-3 py-1 text-sm ring-1 ring-border">{INGREDIENTS.get(id)?.name ?? id}</li>)}
          </ul>
        </section>
      )}

      {history.length > 0 && (
        <section aria-labelledby="recent" className="space-y-3">
          <h2 id="recent" className="text-xl font-semibold">Recently cooked</h2>
          <ul className="divide-y divide-border rounded-xl bg-surface ring-1 ring-border">
            {history.slice(0, 10).map((h) => {
              const r = getRecipe(h.slug);
              return (
                <li key={`${h.slug}-${h.cookedOn}`} className="flex items-center gap-3 px-4 py-3 text-sm">
                  <span aria-hidden>{r?.emoji ?? "🍽️"}</span>
                  {r ? <Link href={`/recipes/${r.slug}`} className="flex-1 font-medium hover:text-primary">{r.title}</Link> : <span className="flex-1 text-text-muted">Recipe no longer available</span>}
                  {h.rating && <span aria-label={`Rated ${h.rating} of 5`}>{"★".repeat(h.rating)}</span>}
                  <span className="text-text-muted">{formatDay(h.cookedOn)}</span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
