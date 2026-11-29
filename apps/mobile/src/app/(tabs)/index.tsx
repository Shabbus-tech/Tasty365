import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { brand, dailyPicks, localDateKey, MEAL_TYPE_LABELS, MEAL_TYPES } from '@tasty365/core';
import { RECIPES } from '@tasty365/content';
import { Chip } from '@/components/chip';
import { RecipeCard } from '@/components/recipe/recipe-card';
import { Screen } from '@/components/screen';
import { useAccount } from '@/lib/account';
import { constraintsFor } from '@/lib/saved';
import { colors, radius, spacing, type } from '@/theme';

export default function HomeScreen() {
  const { state } = useAccount();
  const user = constraintsFor(state);
  const today = localDateKey(new Date());
  const picks = useMemo(() => dailyPicks(RECIPES, today, user), [today, state]); // eslint-disable-line react-hooks/exhaustive-deps
  const items = [
    picks.veg && { r: picks.veg, label: 'Veg pick of the day' },
    picks.nonVeg && { r: picks.nonVeg, label: 'Non-veg pick of the day' },
    picks.breakfast && { r: picks.breakfast, label: 'Breakfast idea' },
  ].filter(Boolean) as { r: NonNullable<typeof picks.veg>; label: string }[];

  return (
    <Screen>
      <View style={styles.hero}>
        <Text style={styles.greeting}>Namaste 👋</Text>
        <Text style={type.display}>What shall we cook today?</Text>
        <Text style={type.muted}>{brand.positioning}</Text>
      </View>

      <View style={styles.section}>
        <Text style={type.title}>Today’s picks</Text>
        {items.length ? (
          items.map(({ r, label }) => <RecipeCard key={label} recipe={r} eyebrow={label} />)
        ) : (
          <Text style={type.muted}>No recipes match your preferences yet.</Text>
        )}
      </View>

      <View style={styles.section}>
        <Text style={type.title}>Browse by meal</Text>
        <View style={styles.chips}>
          {MEAL_TYPES.map((m) => (
            <Chip key={m} label={MEAL_TYPE_LABELS[m]} active={false} onPress={() => router.navigate({ pathname: '/discover', params: { meal: m } })} />
          ))}
        </View>
      </View>

      <Pressable style={({ pressed }) => [styles.banner, pressed && { opacity: 0.9 }]} onPress={() => router.navigate('/planner')} accessibilityRole="button">
        <Text style={styles.bannerTitle}>Plan your week in minutes</Text>
        <Text style={styles.bannerBody}>
          Weekly meal plans with an automatic grocery list, shareable with your cook on WhatsApp. Tap to start.
        </Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: spacing.sm },
  greeting: { color: colors.accentText, fontWeight: '500' },
  section: { gap: spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  banner: { backgroundColor: colors.primary, borderRadius: radius.xl, padding: spacing.xl, gap: spacing.xs },
  bannerTitle: { color: colors.onPrimary, fontSize: 18, fontWeight: '600' },
  bannerBody: { color: colors.onPrimary, opacity: 0.9, lineHeight: 20 },
});
