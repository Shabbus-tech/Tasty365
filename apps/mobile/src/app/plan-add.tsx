import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { addPlanEntries, replacePlanEntry } from '@tasty365/api';
import { MEAL_TYPE_LABELS, MEAL_TYPES, discoverRecipes, formatDay, profileFromRow, type MealType } from '@tasty365/core';
import { RECIPES, getRecipe } from '@tasty365/content';
import { VegMark } from '@/components/recipe/veg-mark';
import { Notice } from '@/components/ui';
import { useAccount } from '@/lib/account';
import { constraintsFor } from '@/lib/saved';
import { supabase } from '@/lib/supabase';
import { colors, radius, spacing, type } from '@/theme';

/** Pick a recipe for a planner slot. Only recipes safe for the user are offered. */
export default function PlanAddScreen() {
  const { date, meal, replace, slug, servings } = useLocalSearchParams<{ date: string; meal: string; replace?: string; slug?: string; servings?: string }>();
  const mealType = ((MEAL_TYPES as readonly string[]).includes(meal) ? meal : 'lunch') as MealType;
  const { state } = useAccount();
  const user = constraintsFor(state);
  const household = state.status === 'signed_in' && state.profile ? profileFromRow(state.profile).householdSize : 2;
  const [query, setQuery] = useState('');
  const [allMeals, setAllMeals] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { recipes, hiddenForUser } = discoverRecipes(RECIPES, { query, mealType: allMeals ? undefined : mealType }, user);

  // Swapping an existing meal keeps its day, meal and servings.
  const replacing = replace && slug ? { id: Number(replace), date, mealType, recipeSlug: slug, servings: Number(servings) || household } : null;
  const pick = async (pick: string) => {
    if (!supabase) return;
    const r = replacing
      ? await replacePlanEntry(supabase, replacing, { recipeSlug: pick })
      : await addPlanEntries(supabase, [{ date, mealType, recipeSlug: pick, servings: household }]);
    if (r.ok) router.back();
    else if (r.limit) router.replace('/premium?from=plan_ahead');
    else setError(r.error);
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ title: replacing ? `Swap ${getRecipe(replacing.recipeSlug)?.title ?? 'meal'}` : `${MEAL_TYPE_LABELS[mealType]} · ${formatDay(date)}`, presentation: 'modal' }} />
      <FlatList
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.sm }}
        keyboardShouldPersistTaps="handled"
        data={recipes}
        keyExtractor={(r) => r.slug}
        ListHeaderComponent={
          <View style={{ gap: spacing.md, marginBottom: spacing.sm }}>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search recipes"
              placeholderTextColor={colors.textSubtle}
              accessibilityLabel="Search recipes"
              style={styles.search}
            />
            <View style={styles.row}>
              <Text style={type.muted}>Show recipes for any meal</Text>
              <Switch value={allMeals} onValueChange={setAllMeals} trackColor={{ true: colors.primary, false: colors.border }} />
            </View>
            {error ? <Notice tone="error">{error}</Notice> : null}
          </View>
        }
        renderItem={({ item }) => (
          <Pressable onPress={() => pick(item.slug)} style={({ pressed }) => [styles.item, pressed && { opacity: 0.7 }]} accessibilityRole="button">
            <Text style={{ fontSize: 24 }}>{item.emoji}</Text>
            <VegMark diet={item.diet} size={14} />
            <Text style={[type.body, { flex: 1 }]}>{item.title}</Text>
            <Text style={type.small}>{item.totalMinutes} min</Text>
          </Pressable>
        )}
        ListEmptyComponent={<Text style={type.muted}>No matching recipes.</Text>}
        ListFooterComponent={hiddenForUser > 0 ? <Text style={[type.small, { marginTop: spacing.md }]}>{hiddenForUser} hidden based on your diet and allergies.</Text> : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  search: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, fontSize: 16, color: colors.text },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  item: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: spacing.md },
});
