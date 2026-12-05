import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { COOK_WITH_TIMES, MEAL_TYPES, MEAL_TYPE_LABELS, cookWith, isPantryStaple, type MealType } from '@tasty365/core';
import { INGREDIENTS, RECIPES } from '@tasty365/content';
import { Chip } from '@/components/chip';
import { RecipeCard } from '@/components/recipe/recipe-card';
import { Screen } from '@/components/screen';
import { useAccount } from '@/lib/account';
import { constraintsFor } from '@/lib/saved';
import { colors, radius, spacing, type, fonts } from '@/theme';

const PICKABLE = [...INGREDIENTS.values()]
  .filter((i) => !isPantryStaple({ aisle: i.aisle, ingredient: i.id }))
  .sort((a, b) => a.name.localeCompare(b.name));
const POPULAR = ['onion', 'tomato', 'potato', 'egg', 'paneer', 'chicken_breast', 'spinach', 'rice', 'moong_dal', 'chickpeas', 'curd', 'capsicum'];

/** Pick ingredients you have; recipes ranked by how many main ingredients you have (same logic as the website). */
export default function WhatCanICookScreen() {
  const { state } = useAccount();
  const user = constraintsFor(state);
  const [have, setHave] = useState<string[]>([]);
  const [q, setQ] = useState('');
  const [maxMinutes, setMaxMinutes] = useState<number | undefined>();
  const [mealType, setMealType] = useState<MealType | undefined>();
  const matches = useMemo(() => cookWith(RECIPES, have, user, { maxMinutes, mealType }), [have, user, maxMinutes, mealType]);
  const toggle = (id: string) => setHave(have.includes(id) ? have.filter((x) => x !== id) : [...have, id]);
  const query = q.trim().toLowerCase();
  const shown = query
    ? PICKABLE.filter((i) => `${i.name} ${i.hindi ?? ''} ${(i.aliases ?? []).join(' ')}`.toLowerCase().includes(query)).slice(0, 30)
    : PICKABLE.filter((i) => POPULAR.includes(i.id));

  return (
    <Screen hasHeader>
      <Text style={type.muted}>Pick what’s in your kitchen. Salt, spices and oil are assumed.</Text>
      {have.length ? (
        <View style={styles.wrap}>
          {have.map((id) => (
            <Chip key={id} label={`${INGREDIENTS.get(id)!.name} ✕`} active onPress={() => toggle(id)} />
          ))}
          <Pressable onPress={() => setHave([])} accessibilityRole="button" hitSlop={8}>
            <Text style={styles.link}>Clear all</Text>
          </Pressable>
        </View>
      ) : null}
      <TextInput value={q} onChangeText={setQ} placeholder="Search: lauki, paneer, chicken…" placeholderTextColor={colors.textSubtle} accessibilityLabel="Search ingredients" style={styles.search} />
      <Text style={type.label}>{query ? 'Matching ingredients' : 'Popular'}</Text>
      <View style={styles.wrap}>
        {shown.map((i) => (
          <Chip key={i.id} label={i.name} active={have.includes(i.id)} onPress={() => toggle(i.id)} />
        ))}
        {!shown.length ? <Text style={type.muted}>No ingredient matches “{q}”.</Text> : null}
      </View>

      <Text style={type.label}>Ready in</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
        <Chip label="Any time" active={!maxMinutes} onPress={() => setMaxMinutes(undefined)} />
        {COOK_WITH_TIMES.map((t) => (
          <Chip key={t} label={`≤ ${t} min`} active={maxMinutes === t} onPress={() => setMaxMinutes(t)} />
        ))}
      </ScrollView>
      <Text style={type.label}>Meal</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
        <Chip label="Any meal" active={!mealType} onPress={() => setMealType(undefined)} />
        {MEAL_TYPES.map((m) => (
          <Chip key={m} label={MEAL_TYPE_LABELS[m]} active={mealType === m} onPress={() => setMealType(m)} />
        ))}
      </ScrollView>

      <Text style={type.title} accessibilityLiveRegion="polite">
        {have.length ? `${matches.length} ${matches.length === 1 ? 'recipe' : 'recipes'} you can make` : 'Pick a few ingredients to start'}
      </Text>
      {have.length > 0 && !matches.length && (maxMinutes || mealType) ? <Text style={type.muted}>Nothing matches these filters — try “Any time” or “Any meal”.</Text> : null}
      {matches.slice(0, 30).map((m) => (
        <RecipeCard
          key={m.recipe.slug}
          recipe={m.recipe}
          compact
          eyebrow={`You have ${m.have.length} of ${m.have.length + m.missing.length}${m.missing.length ? ` · need ${m.missing.slice(0, 2).join(', ')}${m.missing.length > 2 ? '…' : ''}` : ' ✓'}`}
        />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, alignItems: 'center' },
  link: { color: colors.primary, fontFamily: fonts.semibold },
  search: { fontFamily: fonts.regular, borderRadius: radius.pill, paddingHorizontal: spacing.xl, paddingVertical: spacing.md, fontSize: 16, color: colors.text, backgroundColor: colors.surfaceMuted },
});
