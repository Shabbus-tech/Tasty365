import { StyleSheet, Text, View } from 'react-native';
import { SEASONS, checkSuitability, festivalRecipes, formatDay, localDateKey, seasonFor, seasonalRecipes, upcomingFestivals, type Recipe } from '@tasty365/core';
import { RECIPES } from '@tasty365/content';
import { RecipeCard } from '@/components/recipe/recipe-card';
import { Screen } from '@/components/screen';
import { useAccount } from '@/lib/account';
import { constraintsFor } from '@/lib/saved';
import { colors, radius, spacing, type } from '@/theme';

/** Recipes for the season's produce and upcoming festivals (same rules as the website). */
export default function SeasonalScreen() {
  const { state } = useAccount();
  const user = constraintsFor(state);
  const safe = (r: Recipe) => !user || checkSuitability(r, user).ok;
  const today = localDateKey(new Date());
  const season = seasonFor(today);
  const s = SEASONS[season];
  const seasonal = seasonalRecipes(RECIPES.filter(safe), season);
  const festivals = upcomingFestivals(today, 120);

  return (
    <Screen hasHeader>
      <View style={styles.hero}>
        <Text style={type.title}>🌿 In season now: {s.label} ({s.months})</Text>
        <Text style={type.muted}>{s.note}</Text>
        <Text style={type.small}>A general guide — seasons and markets vary across India.</Text>
      </View>
      {seasonal.slice(0, 6).map((m) => (
        <RecipeCard key={m.recipe.slug} recipe={m.recipe} compact eyebrow={`In season: ${m.produce.slice(0, 3).join(', ')}`} />
      ))}

      <Text style={type.display}>🪔 Coming up</Text>
      {!festivals.length ? <Text style={type.muted}>No festivals in our calendar for the next few months.</Text> : null}
      {festivals.map((f) => {
        const recipes = festivalRecipes(RECIPES, f).filter(safe);
        return (
          <View key={f.id} style={{ gap: spacing.sm }}>
            <Text style={type.title}>{f.name}</Text>
            <Text style={type.small}>
              {f.approximate ? 'around ' : ''}
              {formatDay(f.date)}
              {f.endDate ? ` – ${formatDay(f.endDate)}` : ''} · {f.idea}
            </Text>
            {recipes.length ? (
              recipes.slice(0, 4).map((r) => <RecipeCard key={r.slug} recipe={r} compact />)
            ) : (
              <Text style={type.muted}>No suggestions that match your preferences yet.</Text>
            )}
          </View>
        );
      })}
      <Text style={type.small}>
        Festival dates are from published 2026–27 calendars. Lunar festivals (marked “around”) can differ by a day by region or moon sighting.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { gap: spacing.xs, backgroundColor: colors.surfaceMuted, borderRadius: radius['2xl'], padding: spacing.xl },
});
