import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  HEALTH_TAG_RULES,
  MEAL_TYPE_LABELS,
  MEAL_TYPES,
  discoverRecipes,
  hasFeature,
  type DishType,
  type HealthTag,
  type MealType,
  type RecipeFilters,
} from '@tasty365/core';
import { RECIPES } from '@tasty365/content';
import { Chip } from '@/components/chip';
import { RecipeCard } from '@/components/recipe/recipe-card';
import { useAccount } from '@/lib/account';
import { useEntitlement } from '@/lib/entitlement';
import { constraintsFor } from '@/lib/saved';
import { colors, radius, spacing, type } from '@/theme';

const TAGS: HealthTag[] = ['high_protein', 'high_fibre', 'lighter_portion', 'lower_sodium'];


/** Dish-type collections offered as quick chips. */
const COLLECTIONS: [DishType, string][] = [
  ['salad', '🥗 Salads'],
  ['soup', '🍲 Soups'],
];
export default function DiscoverScreen() {
  const params = useLocalSearchParams<{ meal?: string; type?: string }>();
  const insets = useSafeAreaInsets();
  const { state } = useAccount();
  const user = constraintsFor(state);
  const [query, setQuery] = useState('');
  const [veg, setVeg] = useState<RecipeFilters['veg']>();
  const [time, setTime] = useState<number | undefined>();
  const [tag, setTag] = useState<HealthTag | undefined>();
  const { entitlement } = useEntitlement();
  const nutritionFilters = hasFeature('nutrition_filters', entitlement);
  const meal = (MEAL_TYPES as readonly string[]).includes(params.meal ?? '') ? (params.meal as MealType) : undefined;
  const setMeal = (m: MealType | undefined) => router.setParams({ meal: m });
  const dishType = COLLECTIONS.find(([t]) => t === params.type)?.[0];

  const { recipes, hiddenForUser } = useMemo(
    () => discoverRecipes(RECIPES, { query, veg, mealType: meal, maxMinutes: time, healthTag: nutritionFilters ? tag : undefined, dishType }, user),
    [query, veg, meal, time, tag, state, nutritionFilters, dishType], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const header = (
    <View style={{ gap: spacing.md, paddingTop: insets.top + spacing.lg }}>
      <Text style={type.display}>Discover</Text>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search dal, salad, chicken…"
        placeholderTextColor={colors.textSubtle}
        accessibilityLabel="Search recipes"
        returnKeyType="search"
        clearButtonMode="while-editing"
        style={styles.search}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {COLLECTIONS.map(([t, label]) => (
          <Chip key={t} label={label} active={dishType === t} onPress={() => router.setParams({ type: dishType === t ? undefined : t })} />
        ))}
        <Chip label="Veg" active={veg === 'veg'} onPress={() => setVeg(veg === 'veg' ? undefined : 'veg')} />
        <Chip label="Non-veg" active={veg === 'non_veg'} onPress={() => setVeg(veg === 'non_veg' ? undefined : 'non_veg')} />
        {MEAL_TYPES.map((m) => (
          <Chip key={m} label={MEAL_TYPE_LABELS[m]} active={meal === m} onPress={() => setMeal(meal === m ? undefined : m)} />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {[15, 30].map((t) => (
          <Chip key={t} label={`≤ ${t} min`} active={time === t} onPress={() => setTime(time === t ? undefined : t)} />
        ))}
        {TAGS.map((t) => (
          <Chip
            key={t}
            label={nutritionFilters ? HEALTH_TAG_RULES[t].label : `🔒 ${HEALTH_TAG_RULES[t].label}`}
            active={tag === t}
            onPress={() => (nutritionFilters ? setTag(tag === t ? undefined : t) : router.push('/premium?from=nutrition_filters'))}
          />
        ))}
      </ScrollView>
      <Text style={type.small} accessibilityLiveRegion="polite">
        {recipes.length} {recipes.length === 1 ? 'recipe' : 'recipes'}
        {hiddenForUser > 0 ? ` · ${hiddenForUser} hidden based on your diet and allergies` : ''}
      </Text>
    </View>
  );

  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.list}
      data={recipes}
      keyExtractor={(r) => r.slug}
      ListHeaderComponent={header}
      renderItem={({ item }) => <RecipeCard recipe={item} compact />}
      ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
      keyboardShouldPersistTaps="handled"
      ListEmptyComponent={
        <Text style={[type.muted, styles.empty]}>
          {hiddenForUser > 0
            ? 'Every matching recipe is hidden for your safety: it doesn’t fit your diet or allergies, or its allergen information is still being reviewed.'
            : 'No recipes match these filters yet.'}
        </Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, paddingBottom: spacing['3xl'], gap: spacing.md },
  row: { gap: spacing.sm },
  search: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  empty: { backgroundColor: colors.surfaceMuted, borderRadius: radius.lg, padding: spacing.xl, textAlign: 'center' },
});
