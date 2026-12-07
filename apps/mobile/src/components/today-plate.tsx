import { router } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { shadows } from '@tasty365/design';
import { Press3D } from '@/components/press3d';
import { DIET_LABELS, HEALTH_TAG_RULES, balanceScore, indiaHour, plateOrder, type PickSlot, type Recipe } from '@tasty365/core';
import { RecipeCard } from '@/components/recipe/recipe-card';
import { RecipePhoto } from '@/components/recipe/recipe-photo';
import { VegMark } from '@/components/recipe/veg-mark';
import { Button } from '@/components/ui';
import { useAccount } from '@/lib/account';
import { useTodayPicks } from '@/lib/recommendations';
import { colors, radius, spacing, type, fonts } from '@/theme';

const LABELS: Record<PickSlot, string> = { veg: 'Veg pick', nonVeg: 'Non-veg pick', breakfast: 'Breakfast' };
const DIFFICULTY: Record<Recipe['difficulty'], string> = { easy: 'Easy', medium: 'Medium', hard: 'Takes effort' };

/** The signature daily recipe: one hero pick with a reason, plus two alternatives (same logic as the website). */
export function TodayPlate() {
  const today = useTodayPicks();
  const { state } = useAccount();
  if (today.mode === 'loading') return <ActivityIndicator color={colors.primary} />;
  const diet = state.status === 'signed_in' ? (state.profile?.diet as Parameters<typeof plateOrder>[1]) : null;
  const picks = plateOrder(indiaHour(), diet).flatMap((slot) => {
    const p = today.picks[slot];
    if (!p) return [];
    return [{ slot, recipe: ('recipe' in p ? p.recipe : p) as Recipe, reasons: 'reasons' in p ? p.reasons : [] }];
  });
  if (!picks.length) return <Text style={type.muted}>No recipes match your preferences yet.</Text>;
  const [hero, ...alternatives] = picks;
  const r = hero!.recipe;
  const n = r.nutrition.perServing;
  const balance = balanceScore(r.nutrition, r.addedSugarG);
  const tag = r.healthTags.find((t) => t !== 'lighter_portion' && t !== 'lower_saturated_fat');
  const why = hero!.reasons.length ? hero!.reasons.slice(0, 2).join(' · ') : 'Something different from what you’ve had lately';

  return (
    <View style={{ gap: spacing.lg }}>
      <View style={styles.heroShadow}>
      <View style={styles.hero}>
        <Press3D onPress={() => router.push(`/recipe/${r.slug}`)} accessibilityRole="link" accessibilityLabel={r.title} tilt={5} elevation={null} pressedElevation={null}>
          <RecipePhoto recipe={r} emojiSize={64} style={styles.photo} />
        </Press3D>
        <View style={styles.body}>
          <Text style={type.eyebrow}>{LABELS[hero!.slot]}</Text>
          <View style={styles.titleRow}>
            <VegMark diet={r.diet} size={16} />
            <Text style={styles.title} accessibilityRole="header">{r.title}</Text>
          </View>
          <Text style={type.small}>
            {DIET_LABELS[r.diet]}
            {r.jainFriendly ? ' · Jain-friendly' : ''}
            {tag ? ` · ${HEALTH_TAG_RULES[tag].label}` : ''}
          </Text>
          <Text style={type.small}>{r.totalMinutes} min · Serves {r.servings} · {DIFFICULTY[r.difficulty]}</Text>
          <View style={styles.stats}>
            {[
              ['Calories', String(n.kcal)],
              ['Protein', `${n.protein} g`],
              ['Balance', `${balance.score}/10`],
            ].map(([label, value]) => (
              <View key={label} style={styles.stat}>
                <Text style={type.small}>{label}</Text>
                <Text style={styles.statValue}>{value}</Text>
              </View>
            ))}
          </View>
          <Text style={type.small}>Per serving · estimated from ingredients</Text>
          {today.mode === 'personal' ? (
            <Text style={type.body}>
              <Text style={{ fontFamily: fonts.semibold }}>Why this recipe? </Text>
              <Text style={type.muted}>{why}</Text>
            </Text>
          ) : (
            <Pressable onPress={() => router.navigate('/profile')} accessibilityRole="link">
              <Text style={styles.link}>Set your preferences for picks chosen for you</Text>
            </Pressable>
          )}
          <View style={styles.buttons}>
            <View style={{ flex: 1 }}>
              <Button title="Start cooking" onPress={() => router.push(`/cook/${r.slug}`)} />
            </View>
            <View style={{ flex: 1 }}>
              <Button title="View recipe" variant="secondary" onPress={() => router.push(`/recipe/${r.slug}`)} />
            </View>
          </View>
          {today.mode === 'personal' ? (
            <Pressable onPress={() => today.refresh(hero!.slot)} accessibilityRole="button" accessibilityLabel={`Show something else instead of ${r.title}`} hitSlop={8}>
              <Text style={styles.link}>↻ Something else</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
      </View>
      {alternatives.length ? (
        <>
          <Text style={type.label}>Or try</Text>
          {alternatives.slice(0, 2).map(({ slot, recipe }) => (
            <RecipeCard key={slot} recipe={recipe} eyebrow={LABELS[slot]} compact />
          ))}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  heroShadow: { borderRadius: radius['2xl'], backgroundColor: colors.surface, boxShadow: shadows.lg },
  hero: { borderRadius: radius['2xl'], overflow: 'hidden', backgroundColor: colors.surface },
  photo: { width: '100%', aspectRatio: 4 / 3 },
  body: { padding: spacing.xl, gap: spacing.sm },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { ...type.recipeTitle, flex: 1 },
  stats: { flexDirection: 'row', marginVertical: spacing.xs, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.border, paddingVertical: spacing.md },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  statValue: { fontSize: 18, fontFamily: fonts.semibold, color: colors.text },
  buttons: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  link: { color: colors.text, fontFamily: fonts.semibold, textDecorationLine: 'underline' },
});
