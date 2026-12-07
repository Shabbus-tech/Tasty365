import { router } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SEASONS, brand, indiaHour, localDateKey, profileFromRow, seasonFor, upcomingFestivals } from '@tasty365/core';
import { BROWSE_CATEGORIES, RECIPES, getRecipe, homeRowsFor, pickRecipes, type HomeRow } from '@tasty365/content';
import { Marquee } from '@/components/marquee';
import { RecipeCard } from '@/components/recipe/recipe-card';
import { RecipePhoto } from '@/components/recipe/recipe-photo';
import { Screen } from '@/components/screen';
import { TodayPlate } from '@/components/today-plate';
import { useAccount } from '@/lib/account';
import { openDiscover } from '@/lib/discover-link';
import { colors, radius, spacing, type, fonts } from '@/theme';

const PLANNER_PHOTO = getRecipe('vegetable-khichdi');

export default function HomeScreen() {
  const { state } = useAccount();
  const returning = state.status === 'signed_in' && !!state.profile?.onboarding_completed_at;
  const name = returning && state.profile ? profileFromRow(state.profile).displayName?.trim() : null;
  const greeting = returning ? `Welcome back${name ? `, ${name}` : ''}` : 'Namaste';
  const todayKey = localDateKey(new Date());
  const next = upcomingFestivals(todayKey, 45)[0];
  // Rows follow the India day: breakfast and smoothies in the morning, then lunch, snacks, dinner.
  const [first, second, ...rest] = homeRowsFor(indiaHour()).map((row) => ({ ...row, recipes: pickRecipes(RECIPES, row.match) }));

  return (
    <Screen>
      <View style={styles.brandRow}>
        <Image source={require('@/assets/images/mark.png')} style={styles.mark} accessibilityIgnoresInvertColors />
        <Image
          source={require('@/assets/images/wordmark.png')}
          style={styles.wordmark}
          resizeMode="contain"
          accessibilityRole="header"
          accessibilityLabel={brand.name}
        />
      </View>

      <View style={styles.hero}>
        <Text style={type.eyebrow}>{greeting}</Text>
        <Text style={styles.heroTitle}>What shall we cook today?</Text>
        <Text style={type.muted}>{RECIPES.length} healthy recipes from India and around the world, with honest nutrition.</Text>
      </View>

      <Pressable
        onPress={() => openDiscover()}
        accessibilityRole="search"
        accessibilityLabel="Search recipes"
        style={({ pressed }) => [styles.search, pressed && { opacity: 0.8 }]}>
        <Text style={styles.searchText}>Search dal, paneer, smoothies…</Text>
      </Pressable>

      <Marquee gap={spacing.md} contentStyle={styles.bubbles} style={styles.bleed} accessibilityLabel="Browse categories">
        {BROWSE_CATEGORIES.map((c) => {
          const recipe = getRecipe(c.slug);
          return (
            <Pressable key={c.label} onPress={() => openDiscover(c.filter)} accessibilityRole="link" accessibilityLabel={c.label} style={styles.bubble}>
              {recipe ? <RecipePhoto recipe={recipe} emojiSize={28} style={styles.bubblePhoto} /> : <View style={styles.bubblePhoto} />}
              <Text style={styles.bubbleLabel}>{c.label}</Text>
            </Pressable>
          );
        })}
      </Marquee>

      <View style={styles.section}>
        <Text style={type.title}>Today’s plate</Text>
        <TodayPlate />
      </View>

      {first ? <Row row={first} /> : null}
      {second ? <Row row={second} /> : null}

      <Pressable onPress={() => router.navigate('/planner')} accessibilityRole="button" accessibilityLabel="Plan your week in minutes. Open planner" style={({ pressed }) => [styles.feature, pressed && { opacity: 0.92 }]}>
        {PLANNER_PHOTO ? <RecipePhoto recipe={PLANNER_PHOTO} emojiSize={64} style={StyleSheet.absoluteFill} /> : null}
        <View style={styles.featureShade} />
        <View style={styles.featureBody}>
          <Text style={[type.eyebrow, styles.onPhoto]}>Meal planner</Text>
          <Text style={[type.display, styles.onPhoto]}>Plan your week in minutes</Text>
          <Text style={[styles.onPhoto, { opacity: 0.92, lineHeight: 20 }]}>Add recipes to your week and get a grocery list to share on WhatsApp.</Text>
          <Text style={styles.featureButton}>Open planner →</Text>
        </View>
      </Pressable>

      {rest.map((row) => (
        <Row key={row.id} row={row} />
      ))}

      <View style={styles.section}>
        <Text style={type.title}>More ways to cook</Text>
        <View style={styles.shortcuts}>
          <Shortcut icon="💬" title={`Ask ${brand.name}`} body="Ask for a recipe in your own words" onPress={() => router.push('/ask')} />
        </View>
        <View style={styles.shortcuts}>
          <Shortcut icon="🧺" title="What can I cook?" body="Use what you have" onPress={() => router.push('/what-can-i-cook')} />
          <Shortcut
            icon="🪔"
            title="Festivals & seasons"
            body={next ? `${next.name} soon` : `${SEASONS[seasonFor(todayKey)].label} recipes`}
            onPress={() => router.push('/seasonal')}
          />
        </View>
      </View>
    </Screen>
  );
}

function Row({ row }: { row: HomeRow & { recipes: ReturnType<typeof pickRecipes> } }) {
  if (!row.recipes.length) return null;
  return (
    <View style={styles.section}>
      <View style={styles.rowHead}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={type.title} accessibilityRole="header">
            {row.title}
          </Text>
          <Text style={type.small}>{row.subtitle}</Text>
        </View>
        <Pressable onPress={() => openDiscover(row.filter)} accessibilityRole="link" accessibilityLabel={`See all: ${row.title}`} hitSlop={8}>
          <Text style={styles.seeAll}>See all</Text>
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rowList} style={styles.bleed}>
        {row.recipes.map((r) => (
          <RecipeCard key={r.slug} recipe={r} style={styles.rowCard} />
        ))}
      </ScrollView>
    </View>
  );
}

function Shortcut({ icon, title, body, onPress }: { icon: string; title: string; body: string; onPress: () => void }) {
  return (
    <Pressable style={({ pressed }) => [styles.shortcut, pressed && { opacity: 0.8 }]} onPress={onPress} accessibilityRole="button">
      <Text style={styles.shortcutIcon}>{icon}</Text>
      <Text style={type.label}>{title}</Text>
      <Text style={type.small}>{body}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  mark: { width: 36, height: 36 },
  wordmark: { width: 125, height: 32 },
  hero: { gap: spacing.sm },
  heroTitle: { ...type.display, fontSize: 36, lineHeight: 41 },
  search: { minHeight: 52, borderRadius: radius.pill, backgroundColor: colors.surfaceMuted, justifyContent: 'center', paddingHorizontal: spacing.xl },
  searchText: { fontFamily: fonts.regular, color: colors.textSubtle, fontSize: 16 },
  bleed: { marginHorizontal: -spacing.lg },
  bubbles: { gap: spacing.md, paddingHorizontal: spacing.lg },
  bubble: { width: 72, alignItems: 'center', gap: spacing.sm },
  bubblePhoto: { width: 68, height: 68, borderRadius: 34, backgroundColor: colors.surfaceMuted },
  bubbleLabel: { fontSize: 13, fontFamily: fonts.medium, color: colors.text },
  section: { gap: spacing.md },
  rowHead: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.md },
  seeAll: { fontSize: 14, fontFamily: fonts.semibold, color: colors.text, textDecorationLine: 'underline' },
  rowList: { gap: spacing.md, paddingHorizontal: spacing.lg },
  rowCard: { width: 168 },
  feature: { minHeight: 300, borderRadius: radius['2xl'], overflow: 'hidden', justifyContent: 'flex-end', backgroundColor: colors.primary },
  featureShade: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.primary, opacity: 0.45 },
  featureBody: { padding: spacing.xl, gap: spacing.sm },
  onPhoto: { color: colors.onPrimary },
  featureButton: {
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
    backgroundColor: colors.surface,
    color: colors.text,
    fontFamily: fonts.semibold,
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  shortcuts: { flexDirection: 'row', gap: spacing.md },
  shortcut: { flex: 1, gap: 2, padding: spacing.lg, borderRadius: radius.xl, backgroundColor: colors.surfaceMuted },
  shortcutIcon: { fontSize: 24, marginBottom: spacing.xs },
});
