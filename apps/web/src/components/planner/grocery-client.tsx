"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import {
  addCustomGroceryItem,
  getGroceryState,
  listPlan,
  removeCustomGroceryItem,
  setGroceryChecked,
  type GroceryState,
} from "@tasty365/api";
import { AISLE_LABELS, AISLE_ORDER, buildGroceryList, groceryShareText, type PlanEntry } from "@tasty365/core";
import { INGREDIENTS, getRecipe } from "@tasty365/content";
import { Button, NotConfigured, Notice, Spinner } from "@/components/ui";
import { getSupabase } from "@/lib/supabase";
import { useAccount } from "@/lib/use-account";
import { useWeek } from "@/lib/use-week";
import { ShareButtons } from "./share-buttons";
import { WeekNav } from "./week-nav";

export function GroceryClient() {
  const { state } = useAccount();
  const week = useWeek();
  if (state.status === "unconfigured") return <NotConfigured />;
  if (state.status === "loading") return <Spinner />;
  if (state.status === "error") return <Notice tone="error">{state.message}</Notice>;
  if (state.status === "signed_out")
    return (
      <div className="space-y-4">
        <h1 className="text-4xl text-text md:text-5xl">Grocery List</h1>
        <div className="space-y-3 rounded-3xl bg-surface-muted p-6 md:p-7">
          <p className="text-text-muted">Sign in to get a grocery list built automatically from your meal plan.</p>
          <Link href="/login?next=/grocery" className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-on-primary press-3d shadow-sm hover:shadow-md active:shadow-pressed">Sign in</Link>
        </div>
      </div>
    );
  return <Grocery week={week} />;
}

function Grocery({ week }: { week: ReturnType<typeof useWeek> }) {
  const supabase = getSupabase()!;
  const [plan, setPlan] = useState<PlanEntry[] | null>(null);
  const [gs, setGs] = useState<GroceryState>({ checked: new Set(), custom: [] });
  const [error, setError] = useState<string | null>(null);
  const [newItem, setNewItem] = useState("");

  useEffect(() => {
    let live = true;
    Promise.all([listPlan(supabase, week.start, week.end), getGroceryState(supabase, week.start)])
      .then(([p, g]) => {
        if (!live) return;
        setPlan(p);
        setGs(g);
      })
      .catch((e: Error) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [supabase, week.start, week.end]);

  const items = useMemo(() => (plan ? buildGroceryList(plan, getRecipe, INGREDIENTS) : []), [plan]);

  const toggle = async (key: string) => {
    const next = !gs.checked.has(key);
    const flip = (on: boolean) =>
      setGs((g) => {
        const c = new Set(g.checked);
        if (on) c.add(key);
        else c.delete(key);
        return { ...g, checked: c };
      });
    flip(next);
    const r = await setGroceryChecked(supabase, week.start, key, next);
    if (!r.ok) {
      flip(!next);
      setError(r.error);
    }
  };

  const add = async (e: FormEvent) => {
    e.preventDefault();
    const r = await addCustomGroceryItem(supabase, week.start, newItem);
    if (!r.ok) return setError(r.error);
    if (!r.key) return;
    setGs((g) => ({ ...g, custom: [...g.custom, { key: r.key!, label: newItem.trim().replace(/\s+/g, " ") }] }));
    setNewItem("");
  };

  const remove = async (key: string) => {
    const r = await removeCustomGroceryItem(supabase, week.start, key);
    if (!r.ok) return setError(r.error);
    setGs((g) => ({ ...g, custom: g.custom.filter((c) => c.key !== key) }));
  };

  if (!plan) return error ? <Notice tone="error">{error}</Notice> : <Spinner label="Building your list" />;
  const total = items.length + gs.custom.length;
  const done = [...items.map((i) => i.key), ...gs.custom.map((c) => c.key)].filter((k) => gs.checked.has(k)).length;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-4xl text-text md:text-5xl">Grocery List</h1>
          <WeekNav week={week} />
        </div>
        <Link href={`/planner${week.query}`} className="text-sm font-semibold text-primary">Back to planner</Link>
      </header>
      {error && <Notice tone="error">{error}</Notice>}

      {items.length === 0 && (
        <p className="rounded-2xl bg-surface-muted p-6 text-text-muted">
          Nothing planned for this week yet. <Link href={`/planner${week.query}`} className="font-semibold text-primary">Plan some meals</Link> and your list fills in automatically.
        </p>
      )}

      {total > 0 && (
        <p className="text-sm text-text-muted" aria-live="polite">
          {done} of {total} ticked off
        </p>
      )}

      {AISLE_ORDER.map((aisle) => {
        const group = items.filter((i) => i.aisle === aisle);
        if (!group.length) return null;
        return (
          <section key={aisle} aria-labelledby={`aisle-${aisle}`} className="space-y-2">
            <h2 id={`aisle-${aisle}`} className="text-xs font-semibold uppercase tracking-[0.12em] text-text-subtle">{AISLE_LABELS[aisle]}</h2>
            <ul className="divide-y divide-border border-y border-border">
              {group.map((i) => {
                const on = gs.checked.has(i.key);
                return (
                  <li key={i.key}>
                    <label className="flex cursor-pointer items-start gap-3 px-4 py-3">
                      <input type="checkbox" checked={on} onChange={() => toggle(i.key)} className="mt-1 h-5 w-5 accent-[var(--t-color-primary)]" />
                      <span className={`flex-1 ${on ? "text-text-subtle line-through" : ""}`}>
                        <span className="font-medium">{i.name}</span>
                        {i.hindi && <span className="text-text-muted"> · {i.hindi}</span>}
                        {i.optional && <span className="text-text-subtle"> (optional)</span>}
                        <span className="block text-xs text-text-muted">For {i.forRecipes.join(", ")}</span>
                      </span>
                      <span className={`text-sm font-semibold tabular-nums ${on ? "text-text-subtle" : ""}`}>{i.amount}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      <section aria-labelledby="extra" className="space-y-2">
        <h2 id="extra" className="text-xs font-semibold uppercase tracking-[0.12em] text-text-subtle">Also buy</h2>
        {gs.custom.length > 0 && (
          <ul className="divide-y divide-border border-y border-border">
            {gs.custom.map((c) => {
              const on = gs.checked.has(c.key);
              return (
                <li key={c.key} className="flex items-center gap-3 px-4 py-3">
                  <input type="checkbox" aria-label={c.label} checked={on} onChange={() => toggle(c.key)} className="h-5 w-5 accent-[var(--t-color-primary)]" />
                  <span className={`flex-1 ${on ? "text-text-subtle line-through" : ""}`}>{c.label}</span>
                  <button onClick={() => remove(c.key)} aria-label={`Remove ${c.label}`} className="rounded p-1 text-text-muted hover:text-danger">
                    <X size={16} aria-hidden />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <form onSubmit={add} className="flex gap-2">
          <input
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            placeholder="Add an item, e.g. bread"
            aria-label="Add an item"
            maxLength={80}
            className="flex-1 rounded-xl border border-border px-4 py-2.5 outline-none focus:border-text"
          />
          <Button type="submit" variant="secondary" disabled={!newItem.trim()}>Add</Button>
        </form>
      </section>

      {total > 0 && (
        <section className="space-y-3 rounded-3xl bg-surface-muted p-6 md:p-8">
          <h2 className="font-section text-2xl text-text">Send the list</h2>
          <p className="text-sm text-text-muted">Shares everything not yet ticked off, grouped by shop section.</p>
          <ShareButtons text={groceryShareText(items, gs.custom, gs.checked, week.start)} label="Share on WhatsApp" />
        </section>
      )}
    </div>
  );
}
