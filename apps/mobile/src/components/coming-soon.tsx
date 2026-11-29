import { StyleSheet, Text, View } from 'react-native';
import { colors, fontWeight, radius, spacing, type } from '@/theme';

/** Honest placeholder that always names the phase delivering the feature (blueprint §22). */
export function ComingSoon({ phase, children }: { phase: string; children: string }) {
  return (
    <View style={styles.card}>
      <Text style={styles.badge}>Coming in {phase}</Text>
      <Text style={type.muted}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.secondary,
    padding: spacing.xl,
    gap: spacing.md,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.secondarySoft,
    color: colors.primary,
    fontWeight: fontWeight.semibold,
    fontSize: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
});
