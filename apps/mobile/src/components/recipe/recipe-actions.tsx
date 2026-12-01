import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { addPlanEntries, logCooked } from '@tasty365/api';
import { MEAL_TYPE_LABELS, MEAL_TYPES, addDays, formatDay, localDateKey, type MealType, type Recipe } from '@tasty365/core';
import { Chip } from '@/components/chip';
import { Button, Notice } from '@/components/ui';
import { useAccount } from '@/lib/account';
import { supabase } from '@/lib/supabase';
import { colors, radius, spacing, type } from '@/theme';

/** "Add to planner" and "I cooked this" on the recipe screen. */
export function RecipeActions({ recipe }: { recipe: Recipe }) {
  const { state } = useAccount();
  const [open, setOpen] = useState(false);
  const today = localDateKey(new Date());
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i));
  const [date, setDate] = useState(today);
  const [meal, setMeal] = useState<MealType>(recipe.mealTypes[0] ?? 'lunch');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: 'info' | 'error'; text: string } | null>(null);
  const [cooked, setCooked] = useState(false);

  if (state.status !== 'signed_in' || !supabase) {
    return <Button title="Sign in to plan and track" variant="secondary" onPress={() => router.push('/login')} />;
  }
  const client = supabase;
  const servings = state.profile?.household_size ?? recipe.servings;

  const add = async () => {
    setBusy(true);
    const r = await addPlanEntries(client, [{ date, mealType: meal, recipeSlug: recipe.slug, servings }]);
    setBusy(false);
    if (r.ok) {
      setOpen(false);
      setMessage({ tone: 'info', text: `Added to ${MEAL_TYPE_LABELS[meal].toLowerCase()} on ${date === today ? 'today' : formatDay(date)}.` });
    } else if (r.limit) router.push('/premium?from=plan_ahead');
    else setMessage({ tone: 'error', text: r.error });
  };
  const markCooked = async () => {
    setBusy(true);
    const r = await logCooked(client, recipe.slug);
    setBusy(false);
    if (r.ok) setCooked(true);
    else setMessage({ tone: 'error', text: r.error });
  };

  return (
    <View style={{ gap: spacing.sm }}>
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Button title="📅 Add to planner" variant="secondary" onPress={() => setOpen(!open)} />
        </View>
        <View style={{ flex: 1 }}>
          {cooked ? (
            <Button title="✓ Cooked · journey" variant="secondary" onPress={() => router.push('/journey')} />
          ) : (
            <Button title="✓ I cooked this" variant="secondary" disabled={busy} onPress={markCooked} />
          )}
        </View>
      </View>
      {open ? (
        <View style={styles.panel}>
          <Text style={type.label}>Day</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
            {days.map((d, i) => (
              <Chip key={d} label={i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : formatDay(d)} active={d === date} onPress={() => setDate(d)} />
            ))}
          </ScrollView>
          <Text style={type.label}>Meal</Text>
          <View style={styles.wrap}>
            {MEAL_TYPES.map((m) => (
              <Chip key={m} label={MEAL_TYPE_LABELS[m]} active={m === meal} onPress={() => setMeal(m)} />
            ))}
          </View>
          <Button title={busy ? 'Adding…' : `Add to plan (${servings} servings)`} disabled={busy} onPress={add} />
        </View>
      ) : null}
      {message ? <Notice tone={message.tone}>{message.text}</Notice> : null}
      {message?.tone === 'info' ? <Button title="Open planner" variant="secondary" onPress={() => router.navigate('/planner')} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  panel: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
});
