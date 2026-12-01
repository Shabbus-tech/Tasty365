import { router } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { DIET_LABELS, HEALTH_TAG_RULES, balanceScore, plateOrder, type PickSlot, type Recipe } from '@tasty365/core';
import { RecipeCard } from '@/components/recipe/recipe-card';
import { RecipePhoto } from '@/components/recipe/recipe-photo';
import { VegMark } from '@/components/recipe/veg-mark';
import { Button } from '@/components/ui';
import { useAccount } from '@/lib/account';
import { useTodayPicks } from '@/lib/recommendations';
import { colors, radius, spacing, type } from '@/theme';

const LABELS: Record<PickSlot, string> = { veg: 'Veg pick', nonVeg: 'Non-veg pick', breakfast: 'Breakfast' };
const DIFFICULTY: Record<Recipe['difficulty'], string> = { easy: 'Easy', medium: 'Medium', hard: 'Takes effort' };
const indiaHour = () => Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Kolkata' }).format(new Date()));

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
    <View style={{ gap: spacing.md }}>
      <View style={styles.hero}>
        <Pressable onPress={() => router.push(`/recipe/${r.slug}`)} accessibilityRole="link" accessibilityLabel={r.title}>
          <RecipePhoto recipe={r} emojiSize={64} style={styles.photo} />
        </Pressable>
        <View style={styles.body}>
          <Text style={styles.pill}>{LABELS[hero!.slot]}</Text>
          <View style={styles.titleRow}>
            <VegMark diet={r.diet} size={16} />
            <Text style={styles.title} accessibilityRole="header">{r.title}</Text>
          </View>
          <Text style={type.small}>
            {DIET_LABELS[r.diet]}
            {r.jainFriendly ? ' · Jain-friendly' : ''}
            {tag ? ` · ${HEALTH_TAG_RULES[tag].label}` : ''}
          </Text>
          <Text style={type.small}>⏱ {r.totalMinutes} min · 👥 Serves {r.servings} · {DIFFICULTY[r.difficulty]}</Text>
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
              <Text style={{ fontWeight: '600' }}>Why this recipe? </Text>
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
  hero: { borderRadius: radius.xl, overflow: 'hidden', backgroundColor: colors.accentSoft, borderWidth: 1, borderColor: colors.accentLight },
  photo: { width: '100%', aspectRatio: 16 / 10 },
  body: { padding: spacing.lg, gap: spacing.sm },
  pill: { alignSelf: 'flex-start', backgroundColor: colors.primary, color: colors.onPrimary, fontSize: 12, fontWeight: '600', paddingHorizontal: spacing.md, paddingVertical: 4, borderRadius: 999, overflow: 'hidden' },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  title: { flex: 1, fontSize: 22, fontWeight: '700', color: colors.text },
  stats: { flexDirection: 'row', gap: spacing.sm, backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.sm },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 18, fontWeight: '700', color: colors.primary },
  buttons: { flexDirection: 'row', gap: spacing.sm },
  link: { color: colors.primary, fontWeight: '600' },
});
