import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { CUISINE_LABELS, DIET_LABELS, HEALTH_TAG_RULES, type Recipe } from '@tasty365/core';
import { colors, radius, spacing, type, fonts } from '@/theme';
import { RecipePhoto } from './recipe-photo';
import { VegMark } from './veg-mark';

/**
 * Photo-first recipe card (same look as the website): a rounded photo with a quiet tag,
 * cuisine and diet, the title and "X min · Y kcal · Z g protein" underneath. Photos are 4:3 (the shape
 * of every recipe photo); `compact` is a borderless row with a square thumbnail for lists.
 */
export function RecipeCard({ recipe, eyebrow, compact, style }: { recipe: Recipe; eyebrow?: string; compact?: boolean; style?: StyleProp<ViewStyle> }) {
  const tag = recipe.healthTags.find((t) => t !== 'lighter_portion' && t !== 'lower_saturated_fat') ?? recipe.healthTags[0];
  const per = recipe.nutrition.perServing;
  const meta = `${recipe.totalMinutes} min · ${per.kcal} kcal · ${per.protein} g protein`;
  const kind = `${CUISINE_LABELS[recipe.cuisine]} · ${DIET_LABELS[recipe.diet]}`;
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${recipe.title}. ${kind}. ${recipe.prepMinutes} minutes prep, ${recipe.cookMinutes} minutes cooking, ${per.kcal} kcal and ${per.protein} grams protein per serving`}
      onPress={() => router.push(`/recipe/${recipe.slug}`)}
      style={({ pressed }) => [compact ? styles.row : styles.card, pressed && { opacity: 0.8 }, style]}>
      {compact ? (
        <>
          <RecipePhoto recipe={recipe} emojiSize={30} style={styles.thumb} />
          <View style={styles.rowBody}>
            {eyebrow ? <Text style={type.eyebrow}>{eyebrow}</Text> : null}
            <View style={styles.titleRow}>
              <VegMark diet={recipe.diet} />
              <Text style={[type.label, styles.title]} numberOfLines={2}>
                {recipe.title}
              </Text>
            </View>
            <Text style={type.small} numberOfLines={1}>
              {meta}
            </Text>
          </View>
        </>
      ) : (
        <>
          <View>
            <RecipePhoto recipe={recipe} emojiSize={44} style={styles.photo} />
            {tag ? (
              <Text style={styles.tag} numberOfLines={1}>
                {HEALTH_TAG_RULES[tag].label}
              </Text>
            ) : null}
          </View>
          {eyebrow ? <Text style={type.eyebrow}>{eyebrow}</Text> : null}
          <Text style={type.eyebrow} numberOfLines={1}>
            {kind}
          </Text>
          <View style={styles.titleRow}>
            <VegMark diet={recipe.diet} />
            <Text style={[type.label, styles.title]} numberOfLines={2}>
              {recipe.title}
            </Text>
          </View>
          <Text style={type.small}>{meta}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.xs },
  photo: { aspectRatio: 4 / 3, borderRadius: radius.xl, marginBottom: spacing.xs },
  tag: {
    position: 'absolute',
    left: spacing.sm,
    top: spacing.sm,
    maxWidth: '85%',
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 11,
    fontFamily: fonts.semibold,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  thumb: { width: 76, height: 76, borderRadius: radius.lg },
  rowBody: { flex: 1, gap: 3 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  title: { fontFamily: fonts.display, fontSize: 16, lineHeight: 21, flex: 1 },
});
