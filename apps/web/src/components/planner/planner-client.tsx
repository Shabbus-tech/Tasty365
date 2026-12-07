"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, ArrowRightLeft, CalendarDays, Minus, Plus, RefreshCw, Shuffle, NotebookPen, ShoppingBasket, Sparkles, X } from "lucide-react";
import { addPlanEntries, listPlan, loadRecommendationInputs, removePlanEntries, removePlanEntry, replacePlanEntry, setPlanServings } from "@tasty365/api";
import {
  MEAL_TYPE_LABELS,
  MEAL_TYPES,
  brand,
  checkSuitability,
  canPlanDate,
  fillWithPicks,
  hasFeature,
  type PaywallReason,
  planSuggestions,
  formatDay,
  menuShareText,
  MENU_LANGUAGES,
  MENU_LANGUAGE_CODES,
  type MenuLanguageCode,
  profileFromRow,
  weekDates,
  type MealType,
  type PlanEntry,
  DEFAULT_PROFILE,
  planNutrition,
  regeneratePlan,
  suggestReplacement,
  type RecommendationContext,
} from "@tasty365/core";
import { RECIPES, getRecipe, photoFor } from "@tasty365/content";
import { Button, NotConfigured, Notice, Spinner } from "@/components/ui";
import { constraintsFor } from "@/lib/account-hooks";
import { getSupabase } from "@/lib/supabase";
import { useAccount } from "@/lib/use-account";
import { useMenuLanguage } from "@/lib/use-menu-language";
import { useWeek } from "@/lib/use-week";
import { Paywall } from "@/components/premium/paywall";
import { useEntitlement } from "@/lib/use-entitlement";
import { MoveDialog } from "./move-dialog";
import { RecipePicker } from "./recipe-picker";
import { ShareButtons } from "./share-buttons";
import { WeekNav } from "./week-nav";

export function PlannerClient() {
  const { state } = useAccount();
  const week = useWeek();

  if (state.status === "unconfigured") return <NotConfigured />;
  if (state.status === "loading") return <Spinner />;
  if (state.status === "error") return <Notice tone="error">{state.message}</Notice>;
  if (state.status === "signed_out")
    return (
      <div className="space-y-4">
        <h1 className="text-4xl text-text md:text-5xl">Meal Planner</h1>
        <div className="space-y-3 rounded-3xl bg-surface-muted p-6 md:p-7">
          <p className="text-text-muted">Sign in to plan your week, get an automatic grocery list and share the menu with your cook.</p>
          <Link href="/login?next=/planner" className="inline-flex min-h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-on-primary">
            Sign in
          </Link>
        </div>
      </div>
    );
  return <Planner week={week} />;
}

function Planner({ week }: { week: ReturnType<typeof useWeek> }) {
  const { state } = useAccount();
  const supabase = getSupabase()!;
  const user = constraintsFor(state);
  const profile = state.status === "signed_in" && state.profile ? profileFromRow(state.profile) : null;
  const household = profile?.householdSize ?? 2;
  const [entries, setEntries] = useState<PlanEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [picker, setPicker] = useState<{ date: string; mealType: MealType; replace?: PlanEntry } | null>(null);
  const [moving, setMoving] = useState<PlanEntry | null>(null);
  const [lang, setLang] = useMenuLanguage();
  const [busy, setBusy] = useState(false);
  const { entitlement, loading: entitlementLoading } = useEntitlement();
  const [paywall, setPaywall] = useState<PaywallReason | null>(null);
  const [confirmRegen, setConfirmRegen] = useState(false);
  const [shuffles, setShuffles] = useState<Record<number, number>>({});

  const reload = useCallback(async () => {
    try {
      setEntries(await listPlan(supabase, week.start, week.end));
    } catch (e) {
      setError((e as Error).message);
    }
  }, [supabase, week.start, week.end]);

  useEffect(() => {
    let live = true;
    listPlan(supabase, week.start, week.end)
      .then((e) => live && setEntries(e))
      .catch((e: Error) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [supabase, week.start, week.end]);

  const run = async (p: Promise<{ ok: boolean; error?: string; limit?: string }>) => {
    setBusy(true);
    const r = await p;
    if (!r.ok && r.limit === "plan_ahead") setPaywall("plan_ahead");
    else if (!r.ok) setError(r.error ?? "Something went wrong.");
    await reload();
    setBusy(false);
  };

  if (!entries) return error ? <Notice tone="error">{error}</Notice> : <Spinner label="Loading your plan" />;
  const canGenerate = hasFeature("fill_week", entitlement);
  const onboarded = state.status === "signed_in" && !!state.profile?.onboarding_completed_at;
  // Quick check for the button; the personalised version is computed on click.
  const fill = fillWithPicks(entries, RECIPES, week.start, week.today, user, household);
  const upcoming = entries.filter((e) => e.date >= week.today);
  const openDays = weekDates(week.start).filter((d) => d >= week.today);
  const nutrition = planNutrition(entries, week.start, getRecipe);

  /** Everything the recommender needs: profile, cooking history, saved recipes and the plan. */
  const context = async (): Promise<RecommendationContext> => {
    const inputs = await loadRecommendationInputs(supabase, week.today).catch(() => ({ history: [], saved: new Set<string>(), planned: [] }));
    return { profile: profile ?? DEFAULT_PROFILE, ...inputs, planned: [...inputs.planned, ...entries] };
  };
  const fillWeek = async () => {
    if (!canGenerate) return setPaywall("fill_week");
    if (!profile || !onboarded) return run(addPlanEntries(supabase, fill));
    setBusy(true);
    const suggestions = planSuggestions(entries, RECIPES, week.start, week.today, await context(), household);
    await run(addPlanEntries(supabase, suggestions));
  };
  const regenerate = async () => {
    setConfirmRegen(false);
    if (!canGenerate) return setPaywall("fill_week");
    setBusy(true);
    const { remove, add } = regeneratePlan(entries, RECIPES, week.start, week.today, await context(), household);
    // Add first, then remove: if something fails, the week is never left emptier than before.
    const added = await addPlanEntries(supabase, add);
    await run(added.ok ? removePlanEntries(supabase, remove.map((e) => e.id)) : Promise.resolve(added));
  };
  const suggestAnother = async (e: PlanEntry) => {
    if (!canGenerate) return setPaywall("fill_week");
    setBusy(true);
    const skip = shuffles[e.id] ?? 0;
    const alt = suggestReplacement(e, entries, RECIPES, await context(), skip);
    setShuffles({ ...shuffles, [e.id]: skip + 1 });
    if (!alt) {
      setBusy(false);
      return setError("No other recipe fits this meal for your preferences.");
    }
    await run(replacePlanEntry(supabase, e, { recipeSlug: alt.slug }));
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-4xl text-text md:text-5xl">Meal Planner</h1>
          <WeekNav week={week} />
        </div>
        <div className="flex flex-wrap gap-2">
          {openDays.length > 0 && upcoming.length === 0 ? (
            <Button disabled={busy || entitlementLoading || fill.length === 0} onClick={fillWeek}>
              <Sparkles size={18} aria-hidden /> Generate my weekly plan
            </Button>
          ) : (
            <>
              {fill.length > 0 && (
                <Button variant="secondary" disabled={busy || entitlementLoading} onClick={fillWeek}>
                  <Sparkles size={18} aria-hidden /> Fill empty slots
                </Button>
              )}
              {upcoming.length > 0 && (
                <Button variant="secondary" disabled={busy || entitlementLoading} onClick={() => (canGenerate ? setConfirmRegen(true) : setPaywall("fill_week"))} aria-expanded={confirmRegen}>
                  <RefreshCw size={18} aria-hidden /> Regenerate
                </Button>
              )}
            </>
          )}
          <Link href={`/grocery${week.query}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-5 text-sm font-semibold text-text ring-1 ring-border hover:bg-surface-muted">
            <ShoppingBasket size={18} aria-hidden /> Grocery list
          </Link>
          <Link href="/diary" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-surface px-5 text-sm font-semibold text-text ring-1 ring-border hover:bg-surface-muted">
            <NotebookPen size={18} aria-hidden /> Food diary
          </Link>
        </div>
      </header>

      {error && <Notice tone="error">{error}</Notice>}
      {confirmRegen && (
        <div role="alertdialog" aria-labelledby="regen-title" className="space-y-3 rounded-3xl bg-surface-muted p-5">
          <p id="regen-title" className="font-semibold text-text">
            Replace the {upcoming.length} {upcoming.length === 1 ? "meal" : "meals"} planned from {week.today >= week.start ? "today" : formatDay(week.start, { weekday: "long" })} to Sunday with new suggestions?
          </p>
          <p className="text-sm text-text-muted">Earlier days stay as they are. New picks follow your diet, allergies, dislikes, time, budget, skill and equipment, avoid repeats and reuse fresh ingredients.</p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={regenerate} disabled={busy}>Replace meals</Button>
            <Button variant="secondary" onClick={() => setConfirmRegen(false)}>Keep my plan</Button>
          </div>
        </div>
      )}
      {!onboarded && canGenerate && <Notice>Finish your profile to get suggestions that follow your goals, cuisines and kitchen.</Notice>}
      {nutrition.plannedDays > 0 && (
        <section aria-labelledby="week-nutrition" className="space-y-2 rounded-3xl bg-surface-muted p-5 md:p-6">
          <h2 id="week-nutrition" className="text-[11px] font-semibold uppercase tracking-[0.14em] text-text-subtle">
            This week per person · average of {nutrition.plannedDays} planned {nutrition.plannedDays === 1 ? "day" : "days"}
          </h2>
          <dl className="grid grid-cols-3 gap-4 sm:grid-cols-5">
            {([["kcal", "Calories", "kcal"], ["protein", "Protein", "g"], ["carbs", "Carbs", "g"], ["fat", "Fat", "g"], ["fibre", "Fibre", "g"]] as const).map(([k, label, unit]) => (
              <div key={k}>
                <dt className="text-xs text-text-subtle">{label} a day</dt>
                <dd className="text-lg font-semibold tabular-nums text-text">{nutrition.dailyAverage[k].toLocaleString("en-IN")} {unit}</dd>
              </div>
            ))}
          </dl>
          <p className="text-xs text-text-subtle">
            One serving of each planned meal, calculated from the recipes{nutrition.partial ? "; some values are partial" : ""}. Snacks and drinks you don&rsquo;t plan aren&rsquo;t counted.
          </p>
        </section>
      )}
      {!profile?.householdSize && <Notice>Tip: set your household size in your profile so servings match your family.</Notice>}

      <ul className="divide-y divide-border border-y border-border">
        {weekDates(week.start).map((date) => (
          <li key={date} className="grid gap-4 py-6 lg:grid-cols-[12rem_1fr] lg:gap-8">
            <h2 className="flex items-center gap-2 lg:flex-col lg:items-start lg:gap-1">
              <span className="whitespace-nowrap font-section text-2xl text-text">{formatDay(date, { weekday: "long" })}</span>
              {date === week.today && <span className="rounded-full bg-primary px-2.5 py-0.5 text-[11px] font-semibold text-on-primary">Today</span>}
              {(() => {
                const d = nutrition.days.find((x) => x.date === date)!;
                return d.meals > 0 ? (
                  <span className="text-xs text-text-subtle" title={d.partial ? "Some values are partial" : undefined}>
                    {d.perPerson.kcal.toLocaleString("en-IN")} kcal · {d.perPerson.protein} g protein{d.partial ? "*" : ""}
                  </span>
                ) : null;
              })()}
            </h2>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {MEAL_TYPES.map((meal) => {
                const slot = entries.filter((e) => e.date === date && e.mealType === meal);
                return (
                  <section key={meal} aria-label={`${MEAL_TYPE_LABELS[meal]}, ${formatDay(date)}`} className="flex min-w-0 flex-col gap-2">
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-text-subtle">{MEAL_TYPE_LABELS[meal]}</h3>
                    <ul className="space-y-2">
                      {slot.map((e) => {
                        const r = getRecipe(e.recipeSlug);
                        const unsafe = r && user ? !checkSuitability(r, user).ok : false;
                        const photo = r ? photoFor(r.slug) : undefined;
                        return (
                          <li key={e.id} className="overflow-hidden rounded-2xl bg-surface-muted">
                            <div className="flex items-center gap-2.5 p-2">
                              <span className="relative block h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-surface">
                                {photo ? <Image src={photo.path} alt="" fill sizes="44px" className="object-cover" /> : <span aria-hidden className="flex h-full items-center justify-center text-xl">{r?.emoji ?? "🍽️"}</span>}
                              </span>
                              {r ? (
                                <Link href={`/recipes/${r.slug}`} className="line-clamp-2 flex-1 text-sm font-semibold leading-snug hover:underline">{r.title}</Link>
                              ) : (
                                <span className="flex-1 text-sm text-text-muted">Recipe no longer available</span>
                              )}
                              {unsafe && (
                                <span title="No longer matches your diet or allergies" className="text-danger">
                                  <AlertTriangle size={16} aria-label="No longer matches your diet or allergies" />
                                </span>
                              )}
                            </div>
                            <div className="flex items-center justify-between border-t border-border/70 px-1.5 py-1 text-text-muted">
                              <span className="flex items-center" role="group" aria-label="Servings">
                                <button aria-label="Fewer servings" disabled={busy || e.servings <= 1} onClick={() => run(setPlanServings(supabase, e.id, e.servings - 1))} className="rounded-full p-1.5 hover:bg-surface disabled:opacity-40">
                                  <Minus size={13} aria-hidden />
                                </button>
                                <span className="w-5 text-center text-xs font-semibold tabular-nums text-text" aria-label={`${e.servings} servings`}>{e.servings}</span>
                                <button aria-label="More servings" disabled={busy || e.servings >= 20} onClick={() => run(setPlanServings(supabase, e.id, e.servings + 1))} className="rounded-full p-1.5 hover:bg-surface disabled:opacity-40">
                                  <Plus size={13} aria-hidden />
                                </button>
                              </span>
                              <span className="flex items-center">
                                <button aria-label={`Suggest another ${MEAL_TYPE_LABELS[meal].toLowerCase()} instead of ${r?.title ?? "this meal"}`} title="Suggest another" disabled={busy} onClick={() => suggestAnother(e)} className="rounded-full p-1.5 hover:bg-surface hover:text-text">
                                  <Shuffle size={14} aria-hidden />
                                </button>
                                <button aria-label={`Swap ${r?.title ?? "meal"} for another recipe`} title="Choose a recipe" disabled={busy} onClick={() => setPicker({ date, mealType: meal, replace: e })} className="rounded-full p-1.5 hover:bg-surface hover:text-text">
                                  <ArrowRightLeft size={14} aria-hidden />
                                </button>
                                <button aria-label={`Move ${r?.title ?? "meal"} to another day or meal`} title="Move" disabled={busy} onClick={() => setMoving(e)} className="rounded-full p-1.5 hover:bg-surface hover:text-text">
                                  <CalendarDays size={14} aria-hidden />
                                </button>
                                <button aria-label={`Remove ${r?.title ?? "meal"}`} disabled={busy} onClick={() => run(removePlanEntry(supabase, e.id))} className="rounded-full p-1.5 hover:bg-surface hover:text-danger">
                                  <X size={14} aria-hidden />
                                </button>
                              </span>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                    {canPlanDate(date, week.today, entitlement) ? (
                      <button
                        onClick={() => setPicker({ date, mealType: meal })}
                        aria-label={`Add ${MEAL_TYPE_LABELS[meal].toLowerCase()} on ${formatDay(date)}`}
                        className="flex min-h-11 items-center justify-center gap-1 rounded-2xl border border-dashed border-border text-sm font-medium text-text-muted transition-colors hover:border-text-subtle hover:text-text"
                      >
                        <Plus size={15} aria-hidden /> Add
                      </button>
                    ) : (
                      <button
                        onClick={() => setPaywall("plan_ahead")}
                        aria-label={`Planning ${formatDay(date)} needs Premium`}
                        className="flex min-h-11 items-center justify-center gap-1 rounded-2xl bg-accent-soft text-xs font-semibold text-accent-text"
                      >
                        🔒 Premium
                      </button>
                    )}
                  </section>
                );
              })}
            </div>
          </li>
        ))}
      </ul>

      <section className="space-y-3 rounded-3xl bg-surface-muted p-6 md:p-8">
        <h2 className="font-section text-2xl text-text">Share this week’s menu with your cook</h2>
        <p className="text-sm text-text-muted">Sends the menu on WhatsApp with the servings for each meal, in the language your cook reads.</p>
        <label className="block text-sm font-medium">
          Menu language
          <select value={lang} onChange={(e) => setLang(e.target.value as MenuLanguageCode)} className="ml-2 rounded-full border border-border bg-surface px-4 py-2">
            {MENU_LANGUAGE_CODES.map((c) => (
              <option key={c} value={c}>{MENU_LANGUAGES[c].label}{c === "en" ? "" : ` · ${MENU_LANGUAGES[c].native}`}</option>
            ))}
          </select>
        </label>
        {lang !== "en" && (
          <p className="text-xs text-text-subtle">
            Meal names and days are translated; dish names stay in English{MENU_LANGUAGES[lang].devanagari ? " unless we have the Hindi name" : ""}.
          </p>
        )}
        <details className="text-sm">
          <summary className="cursor-pointer font-semibold text-primary">Preview message</summary>
          <pre className="mt-2 whitespace-pre-wrap rounded-xl bg-surface p-3 font-sans text-sm ring-1 ring-border">{menuShareText(entries, getRecipe, week.start, brand.name, lang)}</pre>
        </details>
        <ShareButtons text={menuShareText(entries, getRecipe, week.start, brand.name, lang)} label="Share on WhatsApp" />
      </section>

      {paywall && <Paywall reason={paywall} onClose={() => setPaywall(null)} />}
      {picker && (
        <RecipePicker
          {...picker}
          user={user}
          onClose={() => setPicker(null)}
          heading={picker.replace ? `Swap ${getRecipe(picker.replace.recipeSlug)?.title ?? "meal"} for…` : undefined}
          onPick={(r) =>
            run(
              picker.replace
                ? replacePlanEntry(supabase, picker.replace, { recipeSlug: r.slug })
                : addPlanEntries(supabase, [{ date: picker.date, mealType: picker.mealType, recipeSlug: r.slug, servings: household }]),
            )
          }
        />
      )}
      {moving && (
        <MoveDialog
          entry={moving}
          title={getRecipe(moving.recipeSlug)?.title ?? "meal"}
          dates={weekDates(week.start)}
          canPlan={(d) => canPlanDate(d, week.today, entitlement)}
          onClose={() => setMoving(null)}
          onMove={(to) => run(replacePlanEntry(supabase, moving, to))}
        />
      )}
    </div>
  );
}
