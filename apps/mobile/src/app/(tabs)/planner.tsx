import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { addPlanEntries, listPlan, loadRecommendationInputs, removePlanEntries, removePlanEntry, replacePlanEntry, setPlanServings } from '@tasty365/api';
import {
  MEAL_TYPE_LABELS,
  MEAL_TYPES,
  brand,
  checkSuitability,
  canPlanDate,
  fillWithPicks,
  hasFeature,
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
} from '@tasty365/core';
import { RECIPES, getRecipe } from '@tasty365/content';
import { Chip } from '@/components/chip';
import { Screen } from '@/components/screen';
import { Button, Card, NotConfigured, Notice } from '@/components/ui';
import { WeekNav } from '@/components/week-nav';
import { useAccount } from '@/lib/account';
import { constraintsFor } from '@/lib/saved';
import { supabase } from '@/lib/supabase';
import { useEntitlement } from '@/lib/entitlement';
import { useWeek } from '@/lib/week';
import { colors, radius, spacing, type, fonts } from '@/theme';

export default function PlannerScreen() {
  const { state } = useAccount();
  if (state.status === 'unconfigured') return <Screen><NotConfigured /></Screen>;
  if (state.status === 'loading') return <Screen><ActivityIndicator color={colors.primary} /></Screen>;
  if (state.status !== 'signed_in')
    return (
      <Screen>
        <Text style={type.display}>Meal Planner</Text>
        <Card>
          <Text style={type.muted}>Sign in to plan your week, get an automatic grocery list and share the menu with your cook.</Text>
          <Button title="Sign in" onPress={() => router.push('/login')} />
        </Card>
      </Screen>
    );
  return <Planner />;
}

function Planner() {
  const { state } = useAccount();
  const client = supabase!;
  const week = useWeek();
  const user = constraintsFor(state);
  const profile = state.status === 'signed_in' && state.profile ? profileFromRow(state.profile) : null;
  const onboarded = state.status === 'signed_in' && !!state.profile?.onboarding_completed_at;
  const household = profile?.householdSize ?? 2;
  const [day, setDay] = useState(week.today);
  const [entries, setEntries] = useState<PlanEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [lang, setLang] = useState<MenuLanguageCode>('en');
  const [moving, setMoving] = useState<{ entry: PlanEntry; date: string; meal: MealType } | null>(null);
  const { entitlement, loading: entitlementLoading } = useEntitlement();
  const dates = weekDates(week.start);
  const selected = dates.includes(day) ? day : dates[0]!;

  const load = useCallback(() => {
    let live = true;
    listPlan(client, week.start, week.end)
      .then((e) => live && setEntries(e))
      .catch((e: Error) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [client, week.start, week.end]);
  // Reload whenever the tab regains focus (e.g. after adding a recipe).
  useFocusEffect(load);

  const run = async (p: Promise<{ ok: boolean; error?: string; limit?: string }>) => {
    setBusy(true);
    const r = await p;
    if (!r.ok && r.limit === 'plan_ahead') router.push('/premium?from=plan_ahead');
    else if (!r.ok) setError(r.error ?? 'Something went wrong.');
    try {
      setEntries(await listPlan(client, week.start, week.end));
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  };

  const fill = entries ? fillWithPicks(entries, RECIPES, week.start, week.today, user, household) : [];
  // Personalised suggestions for onboarded users; the shared rotation otherwise.
  const canGenerate = hasFeature('fill_week', entitlement);
  const context = async (list: PlanEntry[]): Promise<RecommendationContext> => {
    const inputs = await loadRecommendationInputs(client, week.today).catch(() => ({ history: [], saved: new Set<string>(), planned: [] }));
    return { profile: profile ?? DEFAULT_PROFILE, ...inputs, planned: [...inputs.planned, ...list] };
  };
  const fillWeek = async () => {
    if (!entries) return;
    if (!canGenerate) return router.push('/premium?from=fill_week');
    if (!profile || !onboarded) return run(addPlanEntries(client, fill));
    setBusy(true);
    await run(addPlanEntries(client, planSuggestions(entries, RECIPES, week.start, week.today, await context(entries), household)));
  };
  const upcoming = entries ? entries.filter((e) => e.date >= week.today) : [];
  const regenerate = () => {
    if (!entries) return;
    if (!canGenerate) return router.push('/premium?from=fill_week');
    Alert.alert('Regenerate the week?', `Replace the ${upcoming.length} meals planned from today to Sunday with new suggestions. Earlier days stay as they are.`, [
      { text: 'Keep my plan', style: 'cancel' },
      {
        text: 'Replace meals',
        onPress: async () => {
          setBusy(true);
          const { remove, add } = regeneratePlan(entries, RECIPES, week.start, week.today, await context(entries), household);
          // Add first, then remove: a failure never leaves the week emptier.
          const added = await addPlanEntries(client, add);
          await run(added.ok ? removePlanEntries(client, remove.map((e) => e.id)) : Promise.resolve(added));
        },
      },
    ]);
  };
  const [shuffles, setShuffles] = useState<Record<number, number>>({});
  const suggestAnother = async (e: PlanEntry) => {
    if (!entries) return;
    if (!canGenerate) return router.push('/premium?from=fill_week');
    setBusy(true);
    const skip = shuffles[e.id] ?? 0;
    setShuffles({ ...shuffles, [e.id]: skip + 1 });
    const alt = suggestReplacement(e, entries, RECIPES, await context(entries), skip);
    if (!alt) {
      setBusy(false);
      return setError('No other recipe fits this meal for your preferences.');
    }
    await run(replacePlanEntry(client, e, { recipeSlug: alt.slug }));
  };
  const nutrition = entries ? planNutrition(entries, week.start, getRecipe) : null;
  const today = nutrition?.days.find((d) => d.date === selected);

  return (
    <Screen>
      <Text style={type.display}>Meal Planner</Text>
      <WeekNav start={week.start} onPrev={week.prev} onNext={week.next} onToday={week.thisWeek} isCurrent={week.isCurrent} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
        {dates.map((d) => (
          <Chip key={d} label={d === week.today ? `Today · ${formatDay(d).split(' ').slice(1).join(' ')}` : formatDay(d)} active={d === selected} onPress={() => setDay(d)} />
        ))}
      </ScrollView>
      {error ? <Notice tone="error">{error}</Notice> : null}
      {nutrition && nutrition.plannedDays > 0 ? (
        <View style={styles.totals} accessible accessibilityLabel={`Per person: ${today?.perPerson.kcal ?? 0} kcal and ${today?.perPerson.protein ?? 0} grams protein on ${formatDay(selected)}; this week's average ${nutrition.dailyAverage.kcal} kcal and ${nutrition.dailyAverage.protein} grams protein a day.`}>
          <Text style={type.small}>
            Per person, {formatDay(selected)}: {today?.perPerson.kcal.toLocaleString('en-IN') ?? 0} kcal · {today?.perPerson.protein ?? 0} g protein{today?.partial ? '*' : ''}
          </Text>
          <Text style={type.small}>
            Week average ({nutrition.plannedDays} planned {nutrition.plannedDays === 1 ? 'day' : 'days'}): {nutrition.dailyAverage.kcal.toLocaleString('en-IN')} kcal · {nutrition.dailyAverage.protein} g protein · {nutrition.dailyAverage.fibre} g fibre a day
          </Text>
          <Text style={styles.note}>One serving of each planned meal. Snacks and drinks you don&apos;t plan aren&apos;t counted.</Text>
        </View>
      ) : null}
      {!entries ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <>
          {MEAL_TYPES.map((meal) => (
            <Card key={meal}>
              <View style={styles.between}>
                <Text style={styles.meal}>{MEAL_TYPE_LABELS[meal].toUpperCase()}</Text>
                {canPlanDate(selected, week.today, entitlement) ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Add ${MEAL_TYPE_LABELS[meal].toLowerCase()} on ${formatDay(selected)}`}
                    onPress={() => router.push({ pathname: '/plan-add', params: { date: selected, meal } })}
                    hitSlop={8}>
                    <Text style={styles.add}>+ Add</Text>
                  </Pressable>
                ) : (
                  <Pressable accessibilityRole="button" accessibilityLabel={`Planning ${formatDay(selected)} needs Premium`} onPress={() => router.push('/premium?from=plan_ahead')} hitSlop={8}>
                    <Text style={styles.locked}>🔒 Premium</Text>
                  </Pressable>
                )}
              </View>
              {entries
                .filter((e) => e.date === selected && e.mealType === meal)
                .map((e) => {
                  const r = getRecipe(e.recipeSlug);
                  const unsafe = r && user ? !checkSuitability(r, user).ok : false;
                  const row = (
                    <View style={styles.entry}>
                      <Pressable style={{ flex: 1 }} onPress={() => r && router.push(`/recipe/${r.slug}`)} accessibilityRole="link">
                        <Text style={type.body} numberOfLines={1}>
                          {r ? `${r.emoji} ${r.title}` : 'Recipe no longer available'}
                          {unsafe ? '  ⚠️' : ''}
                        </Text>
                        {unsafe ? <Text style={styles.warn}>No longer matches your diet or allergies</Text> : null}
                      </Pressable>
                      <Pressable accessibilityLabel="Fewer servings" disabled={busy || e.servings <= 1} onPress={() => run(setPlanServings(client, e.id, e.servings - 1))} hitSlop={6}>
                        <Text style={styles.step}>−</Text>
                      </Pressable>
                      <Text style={type.label} accessibilityLabel={`${e.servings} servings`}>{e.servings}</Text>
                      <Pressable accessibilityLabel="More servings" disabled={busy || e.servings >= 20} onPress={() => run(setPlanServings(client, e.id, e.servings + 1))} hitSlop={6}>
                        <Text style={styles.step}>+</Text>
                      </Pressable>
                      <Pressable accessibilityLabel={`Remove ${r?.title ?? 'meal'}`} disabled={busy} onPress={() => run(removePlanEntry(client, e.id))} hitSlop={6}>
                        <Text style={styles.remove}>✕</Text>
                      </Pressable>
                    </View>
                  );
                  return (
                    <View key={e.id} style={{ gap: spacing.xs }}>
                      {row}
                      <View style={styles.actions}>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Swap ${r?.title ?? 'meal'} for another recipe`}
                          disabled={busy}
                          hitSlop={6}
                          onPress={() => router.push({ pathname: '/plan-add', params: { date: e.date, meal: e.mealType, replace: String(e.id), slug: e.recipeSlug, servings: String(e.servings) } })}>
                          <Text style={styles.action}>⇄ Swap</Text>
                        </Pressable>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Suggest another ${MEAL_TYPE_LABELS[e.mealType].toLowerCase()} instead of ${r?.title ?? 'this meal'}`}
                          disabled={busy}
                          hitSlop={6}
                          onPress={() => suggestAnother(e)}>
                          <Text style={styles.action}>🔀 Suggest another</Text>
                        </Pressable>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`Move ${r?.title ?? 'meal'} to another day or meal`}
                          disabled={busy}
                          hitSlop={6}
                          onPress={() => setMoving(moving?.entry.id === e.id ? null : { entry: e, date: e.date, meal: e.mealType })}>
                          <Text style={styles.action}>📅 Move</Text>
                        </Pressable>
                      </View>
                      {moving?.entry.id === e.id ? (
                        <View style={styles.movePanel}>
                          <Text style={type.label}>Move to</Text>
                          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
                            {dates.filter((d) => canPlanDate(d, week.today, entitlement)).map((d) => (
                              <Chip key={d} label={formatDay(d)} active={d === moving.date} onPress={() => setMoving({ ...moving, date: d })} />
                            ))}
                          </ScrollView>
                          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
                            {MEAL_TYPES.map((m) => (
                              <Chip key={m} label={MEAL_TYPE_LABELS[m]} active={m === moving.meal} onPress={() => setMoving({ ...moving, meal: m })} />
                            ))}
                          </View>
                          <Button
                            title="Move"
                            disabled={busy || (moving.date === e.date && moving.meal === e.mealType)}
                            onPress={() => {
                              const to = { date: moving.date, mealType: moving.meal };
                              setMoving(null);
                              void run(replacePlanEntry(client, e, to));
                            }}
                          />
                        </View>
                      ) : null}
                    </View>
                  );
                })}
            </Card>
          ))}
          {upcoming.length === 0 ? (
            <Button title="✨ Generate my weekly plan" disabled={busy || entitlementLoading || fill.length === 0} onPress={fillWeek} />
          ) : (
            <>
              {fill.length > 0 ? <Button title="✨ Fill empty slots" variant="secondary" disabled={busy || entitlementLoading} onPress={fillWeek} /> : null}
              <Button title="↻ Regenerate" variant="secondary" disabled={busy || entitlementLoading} onPress={regenerate} />
            </>
          )}
          <Button title="🛒 Grocery list" variant="secondary" onPress={() => router.navigate('/grocery')} />
          <Text style={type.label}>Menu language for your cook</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
            {MENU_LANGUAGE_CODES.map((c) => (
              <Chip key={c} label={c === 'en' ? 'English' : MENU_LANGUAGES[c].native} active={c === lang} onPress={() => setLang(c)} />
            ))}
          </ScrollView>
          <Button
            title="Share menu with my cook"
            onPress={() => Share.share({ message: menuShareText(entries, getRecipe, week.start, brand.name, lang) })}
          />
          <Text style={type.small}>
            Opens your share sheet — pick WhatsApp. {lang === 'en' ? 'Dish names include Hindi.' : 'Meal names and days are translated; dish names stay in English unless we have the Hindi name.'}
          </Text>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  meal: { ...type.eyebrow },
  add: { color: colors.primary, fontFamily: fonts.semibold },
  locked: { color: colors.accentText, fontFamily: fonts.semibold, fontSize: 13 },
  entry: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surfaceMuted, borderRadius: radius.md, padding: spacing.md },
  step: { fontSize: 20, color: colors.primary, paddingHorizontal: 4 },
  remove: { fontSize: 16, color: colors.textMuted, paddingHorizontal: 4 },
  warn: { fontFamily: fonts.regular, fontSize: 12, color: colors.danger },
  actions: { flexDirection: 'row', gap: spacing.lg, paddingHorizontal: spacing.sm },
  action: { color: colors.primary, fontFamily: fonts.semibold, fontSize: 13 },
  totals: { gap: 2, padding: spacing.md, borderRadius: radius.xl, backgroundColor: colors.surfaceMuted },
  note: { fontFamily: fonts.regular, fontSize: 11, color: colors.textSubtle },
  movePanel: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.xl, backgroundColor: colors.surfaceMuted },
});
