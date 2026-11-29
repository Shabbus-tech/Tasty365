import { router } from 'expo-router';
import { ActivityIndicator, Text, View } from 'react-native';
import { getRecipe } from '@tasty365/content';
import type { Recipe } from '@tasty365/core';
import { RecipeCard } from '@/components/recipe/recipe-card';
import { Screen } from '@/components/screen';
import { Button, Notice } from '@/components/ui';
import { useSaved } from '@/lib/saved';
import { colors, spacing, type } from '@/theme';

export default function SavedScreen() {
  const { signedIn, saved, loaded, error } = useSaved();
  if (!signedIn) {
    return (
      <Screen hasHeader>
        <Text style={type.muted}>Sign in to save recipes and find them here on any device.</Text>
        <Button title="Sign in" onPress={() => router.push('/login')} />
      </Screen>
    );
  }
  // A saved recipe may have been retired from the catalogue; skip it quietly.
  const recipes = saved.map(getRecipe).filter((r): r is Recipe => !!r);
  return (
    <Screen hasHeader>
      {!loaded && <ActivityIndicator color={colors.primary} />}
      {error ? <Notice tone="error">{error}</Notice> : null}
      {loaded && !recipes.length && <Text style={type.muted}>Nothing saved yet. Tap Save on any recipe.</Text>}
      <View style={{ gap: spacing.md }}>
        {recipes.map((r) => (
          <RecipeCard key={r.slug} recipe={r} compact />
        ))}
      </View>
    </Screen>
  );
}
