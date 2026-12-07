"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight, Minus, Plus, X } from "lucide-react";
import { addDiaryEntries, listDiary, listPlan, removeDiaryEntry, setDiaryServings } from "@tasty365/api";
import { getRecipe } from "@tasty365/content";
import {
  DIARY_NOTE_MAX,
  DIARY_SERVINGS,
  MEAL_TYPE_LABELS,
  addDays,
  diaryDay,
  diaryWeek,
  formatDay,
  formatServings,
  localDateKey,
  nextDiaryServings,
  planToDiary,
  type DiaryEntry,
  type MealType,
  type PlanEntry,
} from "@tasty365/core";
import { RecipePicker } from "@/components/planner/recipe-picker";
import { Button, NotConfigured, Notice, Spinner } from "@/components/ui";
import { constraintsFor } from "@/lib/account-hooks";
import { getSupabase } from "@/lib/supabase";
import { useAccount } from "@/lib/use-account";

export function DiaryClient() {
  const { state } = useAccount();
  if (state.status === "unconfigured") return <NotConfigured />;
  if (state.status === "loading") return <Spinner />;
  if (state.status === "error") return <Notice tone="error">{state.message}</Notice>;
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <h1 className="text-4xl text-text md:text-5xl">Food diary</h1>
        <p className="max-w-2xl text-text-muted">
          Log what you ate. Totals come from our recipes&rsquo; calculated nutrition; anything you type in yourself is kept but not counted.
        </p>
      </header>
      {state.status === "signed_out" ? (
        <div className="space-y-3 rounded-3xl bg-surface-muted p-6 md:p-7">
          <p className="text-text-muted">Sign in to keep a food diary on any device.</p>
          <Link href="/login?next=/diary" className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-on-primary">
            Sign in
          </Link>
        </div>
      ) : (
        <Diary />
      )}
    </div>
  );
}

function Diary() {
  const { state } = useAccount();
  const supabase = getSupabase()!;
  const user = constraintsFor(state);
  const today = localDateKey(new Date());
  const [date, setDate] = useState(today);
  const [entries, setEntries] = useState<DiaryEntry[] | null>(null);
  const [plan, setPlan] = useState<PlanEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [picking, setPicking] = useState<MealType | null>(null);
  const [noting, setNoting] = useState<MealType | null>(null);

  const fetchDay = useCallback(() => Promise.all([listDiary(supabase, addDays(date, -6), date), listPlan(supabase, date, date)]), [supabase, date]);
  const show = ([d, p]: [DiaryEntry[], PlanEntry[]]) => {
    setEntries(d);
    setPlan(p);
  };
  const fail = (e: Error) => {
    setError(e.message);
    setEntries((x) => x ?? []);
  };
  const load = () => fetchDay().then(show, fail);

  useEffect(() => {
    let live = true;
    fetchDay().then((r) => live && show(r), (e: Error) => live && fail(e));
    return () => {
      live = false;
    };
  }, [fetchDay]);

  const run = async (p: Promise<{ ok: true } | { ok: false; error: string }>) => {
    const r = await p;
    setError(r.ok ? null : r.error);
    await load();
    return r.ok;
  };

  if (!entries) return <Spinner label="Loading your diary" />;
  const day = diaryDay(entries, date, getRecipe);
  const week = diaryWeek(entries, date, getRecipe);
  const fromPlan = planToDiary(plan, entries, date);
  const dayName = date === today ? "Today" : date === addDays(today, -1) ? "Yesterday" : formatDay(date, { weekday: "long" });

  return (
    <div className="space-y-8">
      <nav aria-label="Choose a day" className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" className="!px-3" aria-label="Previous day" onClick={() => setDate(addDays(date, -1))}>
          <ChevronLeft size={18} aria-hidden />
        </Button>
        <p className="min-w-40 text-center font-section text-2xl" aria-live="polite">{dayName}</p>
        <Button variant="secondary" className="!px-3" aria-label="Next day" disabled={date >= today} onClick={() => setDate(addDays(date, 1))}>
          <ChevronRight size={18} aria-hidden />
        </Button>
        {date !== today && <Button variant="ghost" onClick={() => setDate(today)}>Back to today</Button>}
      </nav>
      {error && <Notice tone="error">{error}</Notice>}

      <section aria-labelledby="day-totals" className="space-y-3 rounded-3xl bg-surface-muted p-6 md:p-7">
        <h2 id="day-totals" className="text-lg font-bold">Logged {date === today ? "today" : `on ${formatDay(date)}`}</h2>
        {day.entries ? (
          <>
            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-5">
              <Total label="Energy" value={`${day.totals.kcal.toLocaleString("en-IN")} kcal`} />
              <Total label="Protein" value={`${day.totals.protein} g`} />
              <Total label="Carbs" value={`${day.totals.carbs} g`} />
              <Total label="Fat" value={`${day.totals.fat} g`} />
              <Total label="Fibre" value={`${day.totals.fibre} g`} />
            </dl>
            <p className="text-xs text-text-subtle">
              {day.notCounted > 0 && `${day.notCounted} ${day.notCounted === 1 ? "item isn’t" : "items aren’t"} counted (typed notes have no nutrition). `}
              {day.partial && "Some values are estimates. "}
              Nutrition values are estimates; general guidance, not medical advice.
            </p>
          </>
        ) : (
          <p className="text-text-muted">Nothing logged yet.</p>
        )}
        {fromPlan.length > 0 && (
          <Button variant="secondary" onClick={() => run(addDiaryEntries(supabase, fromPlan))}>
            Add {date === today ? "today’s" : "this day’s"} planned meals ({fromPlan.length})
          </Button>
        )}
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        {day.meals.map(({ mealType, entries: list }) => (
          <section key={mealType} aria-labelledby={`meal-${mealType}`} className="space-y-3 rounded-3xl bg-surface p-5 ring-1 ring-border">
            <h2 id={`meal-${mealType}`} className="text-lg font-bold">{MEAL_TYPE_LABELS[mealType]}</h2>
            {list.length > 0 && (
              <ul className="divide-y divide-border">
                {list.map((e) => {
                  const r = e.recipeSlug ? getRecipe(e.recipeSlug) : undefined;
                  const name = r?.title ?? e.customLabel ?? "A recipe no longer available";
                  return (
                    <li key={e.id} className="flex flex-wrap items-center gap-2 py-2.5">
                      <div className="min-w-0 flex-1">
                        {r ? (
                          <Link href={`/recipes/${r.slug}`} className="font-medium hover:underline">{r.title}</Link>
                        ) : (
                          <span className="font-medium">{name}</span>
                        )}
                        <p className="text-xs text-text-muted">
                          {r ? `${formatServings(e.servings)} · ${Math.round(r.nutrition.perServing.kcal * e.servings)} kcal` : "Not counted"}
                        </p>
                      </div>
                      {r && (
                        <div className="flex items-center">
                          <button
                            type="button"
                            aria-label={`Fewer servings of ${name}`}
                            disabled={e.servings <= DIARY_SERVINGS.min}
                            onClick={() => run(setDiaryServings(supabase, e.id, nextDiaryServings(e.servings, -1)))}
                            className="grid size-9 place-items-center rounded-full hover:bg-surface-muted disabled:opacity-40"
                          >
                            <Minus size={16} aria-hidden />
                          </button>
                          <button
                            type="button"
                            aria-label={`More servings of ${name}`}
                            disabled={e.servings >= DIARY_SERVINGS.max}
                            onClick={() => run(setDiaryServings(supabase, e.id, nextDiaryServings(e.servings, 1)))}
                            className="grid size-9 place-items-center rounded-full hover:bg-surface-muted disabled:opacity-40"
                          >
                            <Plus size={16} aria-hidden />
                          </button>
                        </div>
                      )}
                      <button
                        type="button"
                        aria-label={`Remove ${name}`}
                        onClick={() => run(removeDiaryEntry(supabase, e.id))}
                        className="grid size-9 place-items-center rounded-full text-text-muted hover:bg-surface-muted"
                      >
                        <X size={16} aria-hidden />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            {noting === mealType ? (
              <NoteForm
                label={`What else did you have for ${MEAL_TYPE_LABELS[mealType].toLowerCase()}?`}
                onCancel={() => setNoting(null)}
                onSubmit={async (customLabel) => {
                  const ok = await run(addDiaryEntries(supabase, [{ date, mealType, customLabel }]));
                  if (ok) setNoting(null);
                }}
              />
            ) : (
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" className="!px-4" onClick={() => setPicking(mealType)} aria-label={`Add a recipe to ${MEAL_TYPE_LABELS[mealType].toLowerCase()}`}>
                  <Plus size={16} aria-hidden /> Recipe
                </Button>
                <Button variant="ghost" className="!px-4" onClick={() => setNoting(mealType)} aria-label={`Type something else for ${MEAL_TYPE_LABELS[mealType].toLowerCase()}`}>
                  Something else
                </Button>
              </div>
            )}
          </section>
        ))}
      </div>

      <section aria-labelledby="last-7" className="space-y-3">
        <h2 id="last-7" className="text-2xl">Last 7 days</h2>
        <table className="w-full max-w-xl text-sm">
          <thead>
            <tr className="text-left text-text-muted">
              <th scope="col" className="py-2 font-medium">Day</th>
              <th scope="col" className="py-2 font-medium">Energy</th>
              <th scope="col" className="py-2 font-medium">Protein</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {[...week].reverse().map((d) => (
              <tr key={d.date}>
                <th scope="row" className="py-2 text-left font-normal">
                  <button type="button" onClick={() => setDate(d.date)} className={`hover:underline ${d.date === date ? "font-semibold" : ""}`}>
                    {d.date === today ? "Today" : formatDay(d.date)}
                  </button>
                </th>
                {d.entries ? (
                  <>
                    <td className="py-2">{d.totals.kcal.toLocaleString("en-IN")} kcal{d.notCounted ? "*" : ""}</td>
                    <td className="py-2">{d.totals.protein} g</td>
                  </>
                ) : (
                  <td colSpan={2} className="py-2 text-text-subtle">Nothing logged</td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {week.some((d) => d.notCounted) && <p className="text-xs text-text-subtle">* Plus items that aren&rsquo;t counted.</p>}
      </section>

      {picking && (
        <RecipePicker
          date={date}
          mealType={picking}
          user={user}
          heading={`Log ${MEAL_TYPE_LABELS[picking].toLowerCase()}`}
          onClose={() => setPicking(null)}
          onPick={async (r) => {
            const meal = picking;
            setPicking(null);
            await run(addDiaryEntries(supabase, [{ date, mealType: meal, recipeSlug: r.slug }]));
          }}
        />
      )}
    </div>
  );
}

function Total({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-text-muted">{label}</dt>
      <dd className="text-lg font-semibold">{value}</dd>
    </div>
  );
}

function NoteForm({ label, onSubmit, onCancel }: { label: string; onSubmit: (text: string) => Promise<void>; onCancel: () => void }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    await onSubmit(text);
    setBusy(false);
  };
  return (
    <form onSubmit={submit} className="flex flex-wrap gap-2">
      <label className="w-full space-y-1">
        <span className="text-sm font-medium">{label}</span>
        <input
          autoFocus
          value={text}
          maxLength={DIARY_NOTE_MAX}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && onCancel()}
          placeholder="e.g. 2 rotis, a cup of chai"
          className="min-h-11 w-full rounded-full border border-border bg-surface px-4 outline-none focus:border-text"
        />
      </label>
      <Button type="submit" disabled={busy}>Add</Button>
      <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
    </form>
  );
}
