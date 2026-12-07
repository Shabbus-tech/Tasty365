import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { addDiaryEntries, listDiary, listPlan, removeDiaryEntry, setDiaryServings } from '@tasty365/api';
import { getRecipe } from '@tasty365/content';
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
} from '@tasty365/core';
import { Screen } from '@/components/screen';
import { Button, Card, NotConfigured, Notice } from '@/components/ui';
import { useAccount } from '@/lib/account';
import { supabase } from '@/lib/supabase';
import { colors, radius, spacing, type, fonts } from '@/theme';

export default function DiaryScreen() {
  const { state } = useAccount();
  if (state.status === 'unconfigured') return <Screen hasHeader><NotConfigured /></Screen>;
  if (state.status === 'loading') return <Screen hasHeader><ActivityIndicator color={colors.primary} /></Screen>;
  if (state.status !== 'signed_in')
    return (
      <Screen hasHeader>
        <Card>
          <Text style={type.muted}>Sign in to keep a food diary on any device.</Text>
          <Button title="Sign in" onPress={() => router.push('/login')} />
        </Card>
      </Screen>
    );
  return <Diary />;
}

type Result = { ok: true } | { ok: false; error: string };

function Diary() {
  const client = supabase!;
  const today = localDateKey(new Date());
  const [date, setDate] = useState(today);
  const [entries, setEntries] = useState<DiaryEntry[] | null>(null);
  const [plan, setPlan] = useState<PlanEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [noting, setNoting] = useState<MealType | null>(null);
  const [note, setNote] = useState('');

  const load = useCallback(async () => {
    try {
      const [d, p] = await Promise.all([listDiary(client, addDays(date, -6), date), listPlan(client, date, date)]);
      setEntries(d);
      setPlan(p);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
      setEntries((x) => x ?? []);
    }
  }, [client, date]);
  // Reload when coming back from the recipe picker.
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const run = async (p: Promise<Result>) => {
    const r = await p;
    setError(r.ok ? null : r.error);
    await load();
    return r.ok;
  };

  if (!entries) return <Screen hasHeader><ActivityIndicator color={colors.primary} /></Screen>;
  const day = diaryDay(entries, date, getRecipe);
  const week = diaryWeek(entries, date, getRecipe);
  const fromPlan = planToDiary(plan, entries, date);
  const dayName = date === today ? 'Today' : date === addDays(today, -1) ? 'Yesterday' : formatDay(date, { weekday: 'long' });

  return (
    <Screen hasHeader>
      <Text style={type.muted}>Totals come from our recipes’ calculated nutrition; anything you type in yourself is kept but not counted.</Text>
      <View style={styles.dayNav}>
        <Pressable accessibilityRole="button" accessibilityLabel="Previous day" onPress={() => setDate(addDays(date, -1))} style={styles.round}>
          <Text style={styles.arrow}>‹</Text>
        </Pressable>
        <Text style={[type.title, { flex: 1, textAlign: 'center' }]} accessibilityLiveRegion="polite">{dayName}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Next day"
          accessibilityState={{ disabled: date >= today }}
          disabled={date >= today}
          onPress={() => setDate(addDays(date, 1))}
          style={[styles.round, date >= today && { opacity: 0.4 }]}>
          <Text style={styles.arrow}>›</Text>
        </Pressable>
      </View>
      {date !== today && <Button title="Back to today" variant="ghost" onPress={() => setDate(today)} />}
      {error ? <Notice tone="error">{error}</Notice> : null}

      <Card>
        {day.entries ? (
          <>
            <View style={styles.totals}>
              <Total label="Energy" value={`${day.totals.kcal.toLocaleString('en-IN')} kcal`} />
              <Total label="Protein" value={`${day.totals.protein} g`} />
              <Total label="Carbs" value={`${day.totals.carbs} g`} />
              <Total label="Fat" value={`${day.totals.fat} g`} />
              <Total label="Fibre" value={`${day.totals.fibre} g`} />
            </View>
            <Text style={type.small}>
              {day.notCounted > 0 ? `${day.notCounted} ${day.notCounted === 1 ? 'item isn’t' : 'items aren’t'} counted (typed notes have no nutrition). ` : ''}
              {day.partial ? 'Some values are estimates. ' : ''}
              Nutrition values are estimates; general guidance, not medical advice.
            </Text>
          </>
        ) : (
          <Text style={type.muted}>Nothing logged yet.</Text>
        )}
        {fromPlan.length > 0 && (
          <Button variant="secondary" title={`Add ${date === today ? 'today’s' : 'this day’s'} planned meals (${fromPlan.length})`} onPress={() => run(addDiaryEntries(client, fromPlan))} />
        )}
      </Card>

      {day.meals.map(({ mealType, entries: list }) => (
        <Card key={mealType}>
          <Text style={type.title}>{MEAL_TYPE_LABELS[mealType]}</Text>
          {list.map((e) => {
            const r = e.recipeSlug ? getRecipe(e.recipeSlug) : undefined;
            const name = r?.title ?? e.customLabel ?? 'A recipe no longer available';
            return (
              <View key={e.id} style={styles.entry}>
                <Pressable style={{ flex: 1 }} disabled={!r} onPress={() => r && router.push(`/recipe/${r.slug}`)} accessibilityRole={r ? 'link' : undefined}>
                  <Text style={type.body}>{name}</Text>
                  <Text style={type.small}>{r ? `${formatServings(e.servings)} · ${Math.round(r.nutrition.perServing.kcal * e.servings)} kcal` : 'Not counted'}</Text>
                </Pressable>
                {r && (
                  <>
                    <Step label={`Fewer servings of ${name}`} glyph="−" disabled={e.servings <= DIARY_SERVINGS.min} onPress={() => run(setDiaryServings(client, e.id, nextDiaryServings(e.servings, -1)))} />
                    <Step label={`More servings of ${name}`} glyph="+" disabled={e.servings >= DIARY_SERVINGS.max} onPress={() => run(setDiaryServings(client, e.id, nextDiaryServings(e.servings, 1)))} />
                  </>
                )}
                <Step label={`Remove ${name}`} glyph="×" onPress={() => run(removeDiaryEntry(client, e.id))} />
              </View>
            );
          })}
          {noting === mealType ? (
            <View style={{ gap: spacing.sm }}>
              <TextInput
                autoFocus
                value={note}
                onChangeText={setNote}
                maxLength={DIARY_NOTE_MAX}
                placeholder="e.g. 2 rotis, a cup of chai"
                placeholderTextColor={colors.textSubtle}
                accessibilityLabel={`What else did you have for ${MEAL_TYPE_LABELS[mealType].toLowerCase()}?`}
                style={styles.input}
              />
              <View style={styles.row}>
                <Button
                  title="Add"
                  onPress={async () => {
                    if (await run(addDiaryEntries(client, [{ date, mealType, customLabel: note }]))) {
                      setNoting(null);
                      setNote('');
                    }
                  }}
                />
                <Button title="Cancel" variant="ghost" onPress={() => setNoting(null)} />
              </View>
            </View>
          ) : (
            <View style={styles.row}>
              <Button title="+ Recipe" variant="secondary" onPress={() => router.push({ pathname: '/plan-add', params: { date, meal: mealType, diary: '1' } })} />
              <Button title="Something else" variant="ghost" onPress={() => { setNote(''); setNoting(mealType); }} />
            </View>
          )}
        </Card>
      ))}

      <Text style={type.title}>Last 7 days</Text>
      <Card>
        {[...week].reverse().map((d) => (
          <Pressable key={d.date} onPress={() => setDate(d.date)} style={styles.weekRow} accessibilityRole="button">
            <Text style={[type.body, d.date === date && { fontFamily: fonts.semibold }]}>{d.date === today ? 'Today' : formatDay(d.date)}</Text>
            <Text style={type.small}>{d.entries ? `${d.totals.kcal.toLocaleString('en-IN')} kcal${d.notCounted ? '*' : ''} · ${d.totals.protein} g protein` : 'Nothing logged'}</Text>
          </Pressable>
        ))}
        {week.some((d) => d.notCounted) && <Text style={type.small}>* Plus items that aren’t counted.</Text>}
      </Card>
    </Screen>
  );
}

function Total({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ minWidth: '28%' }}>
      <Text style={type.small}>{label}</Text>
      <Text style={[type.body, { fontFamily: fonts.semibold }]}>{value}</Text>
    </View>
  );
}

function Step({ label, glyph, onPress, disabled }: { label: string; glyph: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={[styles.round, disabled && { opacity: 0.4 }]}>
      <Text style={styles.arrow}>{glyph}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  dayNav: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  round: { width: 40, height: 40, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceMuted },
  arrow: { fontSize: 20, color: colors.text, fontFamily: fonts.semibold },
  totals: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  entry: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  input: { fontFamily: fonts.regular, backgroundColor: colors.surfaceMuted, borderRadius: radius.pill, paddingHorizontal: spacing.xl, paddingVertical: spacing.md, fontSize: 16, color: colors.text },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.sm, gap: spacing.md },
});
