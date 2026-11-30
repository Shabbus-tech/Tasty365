import { router } from 'expo-router';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { brand, MEAL_TYPE_LABELS, MEAL_TYPES, PICK_SLOTS, profileFromRow, type PickSlot } from '@tasty365/core';
import { Chip } from '@/components/chip';
import { RecipeCard } from '@/components/recipe/recipe-card';
import { Screen } from '@/components/screen';
import { useAccount } from '@/lib/account';
import { useTodayPicks } from '@/lib/recommendations';
import { colors, radius, spacing, type } from '@/theme';

const LABELS: Record<PickSlot, string> = { veg: 'Veg pick of the day', nonVeg: 'Non-veg pick of the day', breakfast: 'Breakfast idea' };

export default function HomeScreen() {
  const today = useTodayPicks();
  const { state } = useAccount();
  const returning = state.status === 'signed_in' && !!state.profile?.onboarding_completed_at;
  const name = returning && state.profile ? profileFromRow(state.profile).displayName?.trim() : null;
  const greeting = returning ? `Welcome back${name ? `, ${name}` : ''} 👋` : 'Namaste 👋';
  const items =
    today.mode === 'loading'
      ? []
      : PICK_SLOTS.flatMap((slot) => {
          const p = today.picks[slot];
          if (!p) return [];
          return [{ slot, recipe: 'recipe' in p ? p.recipe : p, reasons: 'reasons' in p ? p.reasons : [] }];
        });

  return (
    <Screen>
      <View style={styles.brandRow}>
      <Image source={require('@/assets/images/mark.png')} style={styles.mark} accessibilityIgnoresInvertColors />
      <Text style={styles.wordmark} accessibilityRole="header" accessibilityLabel={brand.name}>
        <Text style={{ color: colors.primary }}>{brand.name.replace(/\d+$/, '')}</Text>
        <Text style={{ color: colors.accent }}>{brand.name.match(/\d+$/)?.[0] ?? ''}</Text>
      </Text>
      </View>
      <View style={styles.hero}>
        <Text style={styles.greeting}>{greeting}</Text>
        <Text style={type.display}>What shall we cook today?</Text>
        <Text style={type.muted}>{brand.positioning}</Text>
      </View>

      <View style={styles.section}>
        <Text style={type.title}>Today’s picks</Text>
        {today.mode === 'loading' ? (
          <ActivityIndicator color={colors.primary} />
        ) : items.length ? (
          items.map(({ slot, recipe, reasons }) => (
            <View key={slot} style={{ gap: spacing.xs }}>
              <RecipeCard recipe={recipe} eyebrow={LABELS[slot]} />
              {today.mode === 'personal' && (
                <View style={styles.why}>
                  <Text style={[type.small, { flex: 1 }]}>{reasons.length ? `Why: ${reasons.slice(0, 2).join(' · ')}` : 'Something different for today'}</Text>
                  <Pressable onPress={() => today.refresh(slot)} accessibilityRole="button" accessibilityLabel={`Show something else instead of ${recipe.title}`} hitSlop={8}>
                    <Text style={styles.other}>↻ Other</Text>
                  </Pressable>
                </View>
              )}
            </View>
          ))
        ) : (
          <Text style={type.muted}>No recipes match your preferences yet.</Text>
        )}
        {today.mode === 'generic' && (
          <Pressable onPress={() => router.navigate('/profile')} accessibilityRole="link">
            <Text style={styles.other}>Set your preferences for picks chosen for you</Text>
          </Pressable>
        )}
      </View>

      <View style={styles.section}>
        <Text style={type.title}>Browse by meal</Text>
        <View style={styles.chips}>
          <Chip label="🥗 Diet & healthy salads" active={false} onPress={() => router.navigate({ pathname: '/discover', params: { type: 'salad' } })} />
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
  wordmark: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  mark: { width: 40, height: 40 },
  greeting: { color: colors.accentText, fontWeight: '500' },
  section: { gap: spacing.md },
  why: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, paddingHorizontal: spacing.xs },
  other: { color: colors.primary, fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  banner: { backgroundColor: colors.primary, borderRadius: radius.xl, padding: spacing.xl, gap: spacing.xs },
  bannerTitle: { color: colors.onPrimary, fontSize: 18, fontWeight: '600' },
  bannerBody: { color: colors.onPrimary, opacity: 0.9, lineHeight: 20 },
});
