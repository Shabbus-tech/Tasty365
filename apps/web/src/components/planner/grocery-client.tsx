"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Pencil, ShoppingBasket, X } from "lucide-react";
import {
  addCustomGroceryItem,
  getGroceryState,
  listPlan,
  removeCustomGroceryItem,
  setGroceryAmount,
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
          <Link href="/login?next=/grocery" className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-on-primary">Sign in</Link>
        </div>
      </div>
    );
  return <Grocery week={week} />;
}

function Grocery({ week }: { week: ReturnType<typeof useWeek> }) {
  const supabase = getSupabase()!;
  const [plan, setPlan] = useState<PlanEntry[] | null>(null);
  const [gs, setGs] = useState<GroceryState>({ checked: new Set(), custom: [], amounts: new Map() });
  const [error, setError] = useState<string | null>(null);
  const [newItem, setNewItem] = useState("");
  const [newAmount, setNewAmount] = useState("");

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
    const r = await addCustomGroceryItem(supabase, week.start, newItem, newAmount);
    if (!r.ok) return setError(r.error);
    if (!r.key) return;
    const amount = newAmount.trim().replace(/\s+/g, " ");
    setGs((g) => ({
      ...g,
      custom: [...g.custom, { key: r.key!, label: newItem.trim().replace(/\s+/g, " ") }],
      amounts: amount ? new Map(g.amounts).set(r.key!, amount) : g.amounts,
    }));
    setNewItem("");
    setNewAmount("");
  };

  const saveAmount = async (key: string, amount: string) => {
    const text = amount.trim().replace(/\s+/g, " ");
    const before = gs.amounts;
    const next = new Map(before);
    if (text) next.set(key, text);
    else next.delete(key);
    setGs((g) => ({ ...g, amounts: next }));
    const r = await setGroceryAmount(supabase, week.start, key, text);
    if (!r.ok) {
      setGs((g) => ({ ...g, amounts: before }));
      setError(r.error);
    }
  };

  const remove = async (key: string) => {
    const r = await removeCustomGroceryItem(supabase, week.start, key);
    if (!r.ok) return setError(r.error);
    setGs((g) => ({ ...g, custom: g.custom.filter((c) => c.key !== key) }));
  };

  if (!plan) return error ? <Notice tone="error">{error}</Notice> : <Spinner label="Building your list" />;
  const total = items.length + gs.custom.length;
  const bought = [...items.filter((i) => gs.checked.has(i.key)).map((i) => ({ key: i.key, name: i.name, amount: gs.amounts.get(i.key) ?? i.amount })), ...gs.custom.filter((c) => gs.checked.has(c.key)).map((c) => ({ key: c.key, name: c.label, amount: gs.amounts.get(c.key) }))];
  const toBuyCustom = gs.custom.filter((c) => !gs.checked.has(c.key));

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

      {total === 0 ? (
        <section aria-labelledby="empty" className="flex flex-col items-center gap-4 rounded-3xl bg-surface-muted px-6 py-10 text-center md:py-14">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-surface text-primary" aria-hidden>
            <ShoppingBasket size={26} />
          </span>
          <h2 id="empty" className="font-section text-3xl text-text">Your grocery list is waiting!</h2>
          <p className="max-w-md text-text-muted">
            Plan your meals for the week and we&rsquo;ll build the list for you: every ingredient, with amounts for your household, grouped by shop section.
          </p>
          <Link href={`/planner${week.query}`} className="inline-flex min-h-12 items-center rounded-full bg-primary px-7 text-sm font-semibold text-on-primary hover:bg-primary-pressed">
            Plan my meals
          </Link>
          <p className="text-sm text-text-subtle">Or add your own items below.</p>
        </section>
      ) : (
        <p className="text-sm text-text-muted" aria-live="polite">
          {bought.length} of {total} bought
        </p>
      )}

      {AISLE_ORDER.map((aisle) => {
        const group = items.filter((i) => i.aisle === aisle && !gs.checked.has(i.key));
        if (!group.length) return null;
        return (
          <section key={aisle} aria-labelledby={`aisle-${aisle}`} className="space-y-2">
            <h2 id={`aisle-${aisle}`} className="text-xs font-semibold uppercase tracking-[0.12em] text-text-subtle">{AISLE_LABELS[aisle]}</h2>
            <ul className="divide-y divide-border border-y border-border">
              {group.map((i) => (
                <li key={i.key} className="flex items-start gap-3 px-4 py-3">
                  <input type="checkbox" id={`g-${i.key}`} checked={false} onChange={() => toggle(i.key)} aria-label={`Bought ${i.name}`} className="mt-1 h-5 w-5 accent-[var(--t-color-primary)]" />
                  <label htmlFor={`g-${i.key}`} className="flex-1 cursor-pointer">
                    <span className="font-medium">{i.name}</span>
                    {i.hindi && <span className="text-text-muted"> · {i.hindi}</span>}
                    {i.optional && <span className="text-text-subtle"> (optional)</span>}
                    <span className="block text-xs text-text-muted">For {i.forRecipes.join(", ")}</span>
                  </label>
                  <AmountEditor name={i.name} value={gs.amounts.get(i.key)} calculated={i.amount} onSave={(a) => saveAmount(i.key, a)} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <section aria-labelledby="extra" className="space-y-2">
        <h2 id="extra" className="text-xs font-semibold uppercase tracking-[0.12em] text-text-subtle">Also buy</h2>
        {toBuyCustom.length > 0 && (
          <ul className="divide-y divide-border border-y border-border">
            {toBuyCustom.map((c) => (
              <li key={c.key} className="flex items-center gap-3 px-4 py-3">
                <input type="checkbox" aria-label={`Bought ${c.label}`} checked={false} onChange={() => toggle(c.key)} className="h-5 w-5 accent-[var(--t-color-primary)]" />
                <span className="flex-1">{c.label}</span>
                <AmountEditor name={c.label} value={gs.amounts.get(c.key)} onSave={(a) => saveAmount(c.key, a)} />
                <button onClick={() => remove(c.key)} aria-label={`Remove ${c.label}`} className="rounded p-1 text-text-muted hover:text-danger">
                  <X size={16} aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={add} className="flex flex-wrap gap-2">
          <input
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            placeholder="Add an item, e.g. bread"
            aria-label="Add an item"
            maxLength={80}
            className="min-w-0 flex-[3] rounded-xl border border-border bg-surface px-4 py-2.5 outline-none focus:border-text"
          />
          <input
            value={newAmount}
            onChange={(e) => setNewAmount(e.target.value)}
            placeholder="How much (optional)"
            aria-label="How much"
            maxLength={40}
            className="min-w-0 flex-[2] rounded-xl border border-border bg-surface px-4 py-2.5 outline-none focus:border-text"
          />
          <Button type="submit" variant="secondary" disabled={!newItem.trim()}>Add</Button>
        </form>
      </section>

      {bought.length > 0 && (
        <section aria-labelledby="bought" className="space-y-2">
          <h2 id="bought" className="text-xs font-semibold uppercase tracking-[0.12em] text-text-subtle">Bought ({bought.length})</h2>
          <ul className="divide-y divide-border border-y border-border">
            {bought.map((b) => (
              <li key={b.key} className="flex items-center gap-3 px-4 py-2.5 text-text-subtle">
                <input type="checkbox" checked onChange={() => toggle(b.key)} aria-label={`Not bought yet: ${b.name}`} className="h-5 w-5 accent-[var(--t-color-primary)]" />
                <span className="flex-1 line-through">{b.name}</span>
                {b.amount && <span className="text-sm tabular-nums line-through">{b.amount}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {total > 0 && (
        <section className="space-y-3 rounded-3xl bg-surface-muted p-6 md:p-8">
          <h2 className="font-section text-2xl text-text">Send the list</h2>
          <p className="text-sm text-text-muted">Shares everything not yet bought, grouped by shop section, with your amounts.</p>
          <ShareButtons text={groceryShareText(items, gs.custom, gs.checked, week.start, gs.amounts)} label="Share on WhatsApp" />
        </section>
      )}
    </div>
  );
}

/** Shows the amount to buy; tap to change it. Clearing it goes back to the calculated amount. */
function AmountEditor({ name, value, calculated, onSave }: { name: string; value?: string; calculated?: string; onSave: (amount: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (editing) input.current?.focus();
  }, [editing]);
  const shown = value ?? calculated;
  if (editing)
    return (
      <form
        className="flex items-center gap-1"
        onSubmit={(e) => {
          e.preventDefault();
          setEditing(false);
          if (draft.trim() !== (value ?? "")) onSave(draft);
        }}
      >
        <input
          ref={input}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && setEditing(false)}
          maxLength={40}
          placeholder={calculated ?? "e.g. 1 kg"}
          aria-label={`Amount of ${name}`}
          className="w-28 rounded-lg border border-border bg-surface px-2 py-1 text-sm outline-none focus:border-text"
        />
        <Button type="submit" variant="secondary" className="!min-h-8 !px-3 !py-1 text-xs">Save</Button>
      </form>
    );
  return (
    <button
      type="button"
      onClick={() => {
        setDraft(value ?? "");
        setEditing(true);
      }}
      aria-label={`Change amount of ${name}${shown ? ` (now ${shown})` : ""}`}
      className="inline-flex items-center gap-1.5 rounded-lg px-1.5 py-0.5 text-sm font-semibold tabular-nums hover:bg-surface-muted"
    >
      {shown ?? <span className="font-normal text-text-subtle">Amount</span>}
      {value && calculated && <span className="text-[11px] font-normal text-text-subtle">(edited)</span>}
      <Pencil size={12} aria-hidden className="text-text-subtle" />
    </button>
  );
}
