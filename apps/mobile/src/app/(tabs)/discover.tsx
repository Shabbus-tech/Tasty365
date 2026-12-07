import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState, type ReactNode } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  answerFromRecipes,
  ALLERGY_FILTER_NOTE,
  DISH_TYPES,
  HEALTH_TAG_RULES,
  HEALTH_TAGS,
  MEAL_TYPE_LABELS,
  MEAL_TYPES,
  NON_VEG_PROTEINS,
  NON_VEG_PROTEIN_LABELS,
  SMART_COLLECTIONS,
  SMART_COLLECTION_KEYS,
  discoverRecipes,
  RECIPE_SORTS,
  RECIPE_SORT_KEYS,
  type RecipeSort,
  sortRecipes,
  hasFeature,
  type DishType,
  type HealthTag,
  type MealType,
  type NonVegProtein,
  type SmartCollection,
  hasAnyAllergies,
  hiddenNote,
} from '@tasty365/core';
import { ASK_INGREDIENTS, RECIPES, RECIPE_ADDED_ORDER } from '@tasty365/content';
import { Chip } from '@/components/chip';
import { RecipeCard } from '@/components/recipe/recipe-card';
import { useAccount } from '@/lib/account';
import { useEntitlement } from '@/lib/entitlement';
import { constraintsFor } from '@/lib/saved';
import { colors, radius, spacing, type, fonts } from '@/theme';

const TAGS: HealthTag[] = ['high_protein', 'high_fibre', 'lighter_portion', 'lower_sodium'];

/** Non-veg groups with recipes; the rest show as coming soon. */
const PROTEIN_COUNTS = Object.fromEntries(NON_VEG_PROTEINS.map((p) => [p, RECIPES.filter((r) => r.proteins.includes(p)).length])) as Record<NonVegProtein, number>;

/** Dish-type collections offered as quick chips (same as the website). */
const COLLECTIONS: [DishType, string][] = [
  ['salad', 'Salads'],
  ['soup', 'Soups'],
  ['smoothie', 'Smoothies'],
  ['breakfast', 'Breakfast dishes'],
  ['curry', 'Curries'],
  ['dal', 'Dals'],
  ['rice', 'Rice'],
  ['dessert', 'Desserts'],
];

const DIETS = [
  ['veg', 'Veg'],
  ['vegan', 'Vegan'],
  ['non_veg', 'Non-veg'],
] as const;

type Params = { q?: string; meal?: string; type?: string; time?: string; tag?: string; diet?: string; meat?: string; col?: string; sort?: string };

const oneOf = <T extends string>(list: readonly T[], v: string | undefined): T | undefined => (list as readonly string[]).includes(v ?? '') ? (v as T) : undefined;

/**
 * Discover mirrors the website: search, a quick row (diet + dish collections), and the
 * rest of the filters behind a Filters button. Filters live in the route params, so
 * links from Home ("See all", category circles) open the right view.
 */
export default function DiscoverScreen() {
  const params = useLocalSearchParams<Params>();
  const insets = useSafeAreaInsets();
  const { state } = useAccount();
  const user = constraintsFor(state);
  const [query, setQuery] = useState(params.q ?? '');
  const { entitlement } = useEntitlement();
  const nutritionFilters = hasFeature('nutrition_filters', entitlement);

  const veg = oneOf(['veg', 'vegan', 'non_veg'] as const, params.diet);
  const meal = oneOf<MealType>(MEAL_TYPES, params.meal);
  const dishType = oneOf<DishType>(DISH_TYPES, params.type);
  const minutes = Number(params.time);
  const time = minutes > 0 ? minutes : undefined;
  const tag = oneOf<HealthTag>(HEALTH_TAGS, params.tag);
  const protein = veg === 'non_veg' ? oneOf<NonVegProtein>(NON_VEG_PROTEINS, params.meat) : undefined;
  const collection = oneOf<SmartCollection>(SMART_COLLECTION_KEYS, params.col);
  const sort: RecipeSort = oneOf<RecipeSort>(RECIPE_SORT_KEYS, params.sort) ?? 'az';
  const panelCount = [meal, time, tag, collection].filter(Boolean).length;
  const [open, setOpen] = useState(panelCount > 0);

  const set = (p: Partial<Record<keyof Params, string | undefined>>) => router.setParams(p);
  const toggle = (key: keyof Params, value: string, current: string | number | undefined) => set({ [key]: String(current) === value ? undefined : value });

  const { recipes, hiddenForUser } = useMemo(() => {
    const r = discoverRecipes(
      RECIPES,
      { query, veg, mealType: meal, maxMinutes: time, healthTag: nutritionFilters ? tag : undefined, dishType, protein, collection },
      user,
    );
    return { ...r, recipes: sortRecipes(r.recipes, sort, RECIPE_ADDED_ORDER) };
  }, [query, veg, meal, time, tag, state, nutritionFilters, dishType, protein, collection, sort]); // eslint-disable-line react-hooks/exhaustive-deps

  // A question typed into search ("quick veg dinner under 30 minutes") that no recipe contains
  // word for word: read it the way Ask does instead of showing nothing.
  const onlyQuery = !veg && !meal && !time && !tag && !dishType && !protein && !collection;
  const fallback = !recipes.length && query.trim() && onlyQuery ? answerFromRecipes(query, RECIPES, ASK_INGREDIENTS, user) : null;
  const understood = fallback && fallback.recipes.length && fallback.intent.understood.length ? fallback : null;

  const header = (
    <View style={{ gap: spacing.lg, paddingTop: insets.top + spacing.lg, paddingBottom: spacing.sm }}>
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
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row} style={styles.bleed} accessibilityLabel="Veg or non-veg">
        <Pressable
          onPress={() => setOpen((o) => !o)}
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          style={[styles.filters, open && styles.filtersOpen]}>
          <Text style={[styles.filtersText, open && { color: colors.onPrimary }]}>Filters{panelCount ? ` · ${panelCount}` : ''}</Text>
        </Pressable>
        <Chip label="All" active={!veg} onPress={() => set({ diet: undefined, meat: undefined })} />
        {DIETS.map(([v, label]) => (
          <Chip key={v} label={label} active={veg === v} onPress={() => set({ diet: veg === v ? undefined : v, meat: undefined })} />
        ))}
        <View style={styles.divider} />
        {COLLECTIONS.map(([t, label]) => (
          <Chip key={t} label={label} active={dishType === t} onPress={() => toggle('type', t, dishType)} />
        ))}
      </ScrollView>
      {veg === 'non_veg' ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row} style={styles.bleed} accessibilityLabel="Non-veg type">
          <Chip label="All non-veg" active={!protein} onPress={() => set({ meat: undefined })} />
          {NON_VEG_PROTEINS.map((p) =>
            PROTEIN_COUNTS[p] > 0 ? (
              <Chip key={p} label={NON_VEG_PROTEIN_LABELS[p]} active={protein === p} onPress={() => toggle('meat', p, protein)} />
            ) : (
              <Text key={p} style={styles.soon}>
                {NON_VEG_PROTEIN_LABELS[p]} · soon
              </Text>
            ),
          )}
        </ScrollView>
      ) : null}
      {open ? (
        <View style={styles.panel}>
          <Group title="Sort">
            {RECIPE_SORT_KEYS.map((k) => (
              <Chip key={k} label={RECIPE_SORTS[k]} active={sort === k} onPress={() => set({ sort: k === 'az' ? undefined : k })} />
            ))}
          </Group>
          <Group title="Meal">
            {MEAL_TYPES.map((m) => (
              <Chip key={m} label={MEAL_TYPE_LABELS[m]} active={meal === m} onPress={() => toggle('meal', m, meal)} />
            ))}
          </Group>
          <Group title="Time">
            {[15, 30, 45].map((t) => (
              <Chip key={t} label={`Under ${t} min`} active={time === t} onPress={() => toggle('time', String(t), time)} />
            ))}
          </Group>
          <Group title="Collections">
            {SMART_COLLECTION_KEYS.map((c) => (
              <Chip key={c} label={SMART_COLLECTIONS[c].label} active={collection === c} onPress={() => toggle('col', c, collection)} />
            ))}
          </Group>
          <Group title="Health">
            {TAGS.map((t) => (
              <Chip
                key={t}
                label={nutritionFilters ? HEALTH_TAG_RULES[t].label : `🔒 ${HEALTH_TAG_RULES[t].label}`}
                active={tag === t}
                onPress={() => (nutritionFilters ? toggle('tag', t, tag) : router.push('/premium?from=nutrition_filters'))}
              />
            ))}
          </Group>
        </View>
      ) : null}
      {/* With the question fallback, "0 recipes" would contradict the results shown. */}
      {understood ? (
        hiddenForUser > 0 ? <Text style={type.small}>{hiddenNote(hiddenForUser, user)}</Text> : null
      ) : (
        <Text style={type.small} accessibilityLiveRegion="polite">
          {recipes.length} {recipes.length === 1 ? 'recipe' : 'recipes'}
          {hiddenForUser > 0 ? ` · ${hiddenNote(hiddenForUser, user)}` : ''}
        </Text>
      )}
      {hasAnyAllergies(user) ? <Text style={type.small}>{ALLERGY_FILTER_NOTE}</Text> : null}
    </View>
  );

  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.list}
      data={recipes}
      numColumns={2}
      columnWrapperStyle={styles.columns}
      keyExtractor={(r) => r.slug}
      ListHeaderComponent={header}
      renderItem={({ item }) => <RecipeCard recipe={item} style={styles.cell} />}
      keyboardShouldPersistTaps="handled"
      ListEmptyComponent={
        understood ? (
          <View style={{ gap: spacing.md }}>
            <Text style={type.title}>No recipe contains all those words — here’s what we found</Text>
            <View style={styles.wrap} accessibilityLabel={`Understood as ${understood.intent.understood.join(', ')}`}>
              {understood.intent.understood.map((u) => (
                <Text key={u} style={styles.understood}>{u}</Text>
              ))}
            </View>
            <Text style={type.muted}>{understood.message}</Text>
            {understood.recipes.map(({ recipe }) => (
              <RecipeCard key={recipe.slug} recipe={recipe} compact />
            ))}
          </View>
        ) : (
        <Text style={[type.muted, styles.empty]}>
          {hiddenForUser > 0
            ? 'Every matching recipe is hidden for your safety: it doesn’t fit your diet or allergies, or its allergen information is still being reviewed.'
            : 'No recipes match these filters yet.'}
        </Text>
        )
      }
    />
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ gap: spacing.sm }} accessibilityLabel={title}>
      <Text style={type.eyebrow}>{title}</Text>
      <View style={styles.wrap}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  understood: { backgroundColor: colors.secondarySoft, borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: 4, fontFamily: fonts.medium, fontSize: 13, color: colors.text, overflow: 'hidden' },
  soon: { fontFamily: fonts.regular, alignSelf: 'center', paddingHorizontal: spacing.md, color: colors.textSubtle, fontSize: 14 },
  list: { padding: spacing.lg, paddingBottom: spacing['3xl'], gap: spacing.xl },
  columns: { gap: spacing.md },
  cell: { flex: 1, maxWidth: '50%' },
  bleed: { marginHorizontal: -spacing.lg },
  row: { gap: spacing.sm, paddingHorizontal: spacing.lg, alignItems: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  divider: { width: 1, height: 20, backgroundColor: colors.border, marginHorizontal: spacing.xs },
  filters: { borderRadius: radius.pill, borderWidth: 1, borderColor: colors.text, paddingHorizontal: spacing.lg, paddingVertical: 8 },
  filtersOpen: { backgroundColor: colors.primary },
  filtersText: { color: colors.text, fontFamily: fonts.semibold, fontSize: 14 },
  panel: { backgroundColor: colors.surfaceMuted, borderRadius: radius['2xl'], padding: spacing.lg, gap: spacing.lg },
  search: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.xl,
    minHeight: 52,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.surfaceMuted,
  },
  empty: { backgroundColor: colors.surfaceMuted, borderRadius: radius.xl, padding: spacing.xl, textAlign: 'center' },
});
