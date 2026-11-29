import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { HEALTH_TAG_RULES, type Recipe } from '@tasty365/core';
import { colors, radius, spacing, type } from '@/theme';
import { VegMark } from './veg-mark';

export function RecipeCard({ recipe, eyebrow, compact }: { recipe: Recipe; eyebrow?: string; compact?: boolean }) {
  const tag = recipe.healthTags.find((t) => t !== 'lighter_portion' && t !== 'lower_saturated_fat') ?? recipe.healthTags[0];
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${recipe.title}, ${recipe.totalMinutes} minutes`}
      onPress={() => router.push(`/recipe/${recipe.slug}`)}
      style={({ pressed }) => [styles.card, compact && styles.compact, pressed && { opacity: 0.85 }]}>
      <View style={[styles.art, compact && styles.artCompact]}>
        <Text style={{ fontSize: compact ? 32 : 48 }}>{recipe.emoji}</Text>
      </View>
      <View style={styles.body}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow.toUpperCase()}</Text> : null}
        <View style={styles.titleRow}>
          <VegMark diet={recipe.diet} />
          <Text style={[type.label, styles.title]} numberOfLines={2}>
            {recipe.title}
          </Text>
        </View>
        <Text style={type.small}>
          {recipe.totalMinutes} min · {recipe.nutrition.perServing.kcal} kcal{tag ? ` · ${HEALTH_TAG_RULES[tag].label}` : ''}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  compact: { flexDirection: 'row' },
  art: { aspectRatio: 16 / 9, backgroundColor: colors.secondarySoft, alignItems: 'center', justifyContent: 'center' },
  artCompact: { aspectRatio: 1, width: 88 },
  body: { padding: spacing.lg, gap: spacing.xs, flex: 1 },
  eyebrow: { fontSize: 11, fontWeight: '700', color: colors.accentText, letterSpacing: 0.5 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { fontSize: 16, flex: 1 },
});
