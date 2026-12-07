import { StyleSheet, Text } from 'react-native';
import { colors, radius, spacing, fonts } from '@/theme';
import { Press3D } from './press3d';

export function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Press3D
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      tilt={0}
      elevation={active ? 'pressed' : 'sm'}
      pressedElevation="pressed"
      style={[styles.chip, active && styles.active]}>
      <Text style={[styles.text, active && styles.activeText]}>{label}</Text>
    </Press3D>
  );
}

const styles = StyleSheet.create({
  chip: { borderRadius: radius.pill, backgroundColor: colors.secondarySoft, paddingHorizontal: spacing.lg, paddingVertical: 9 },
  active: { backgroundColor: colors.primary, borderColor: colors.primary },
  text: { color: colors.text, fontFamily: fonts.medium, fontSize: 14 },
  activeText: { color: colors.onPrimary },
});
