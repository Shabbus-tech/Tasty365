import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import type { Recipe } from '@tasty365/core';
import { photoFor } from '@tasty365/content';
import { colors } from '@/theme';

/** Photos are served by the website so the app stays small and photos can change without a release. */
const SITE_URL = (process.env.EXPO_PUBLIC_SITE_URL ?? 'https://tasty365.vercel.app').replace(/\/+$/, '');

/** Recipe photo with the emoji underneath as a placeholder (shown while loading, offline, or when there's no photo). */
export function RecipePhoto({ recipe, emojiSize, style }: { recipe: Recipe; emojiSize: number; style?: StyleProp<ViewStyle> }) {
  const photo = photoFor(recipe.slug);
  const [failed, setFailed] = useState(false);
  const showPhoto = photo && !failed;
  return (
    <View
      style={[styles.box, style]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={showPhoto ? `Photo of ${recipe.title}` : `${recipe.title} (photo coming soon)`}>
      <Text style={{ fontSize: emojiSize }}>{recipe.emoji}</Text>
      {showPhoto ? (
        <Image
          source={{ uri: `${SITE_URL}${photo.path}` }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={150}
          cachePolicy="disk"
          onError={() => setFailed(true)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.secondarySoft, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
});
