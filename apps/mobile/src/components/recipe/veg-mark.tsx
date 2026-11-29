import { View } from 'react-native';
import { isVegDiet, type RecipeDiet } from '@tasty365/core';
import { colors } from '@/theme';

export function VegMark({ diet, size = 16 }: { diet: RecipeDiet; size?: number }) {
  const tint = isVegDiet(diet) ? colors.veg : colors.nonVeg;
  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={isVegDiet(diet) ? 'Vegetarian' : 'Non-vegetarian'}
      style={{ width: size, height: size, borderWidth: 2, borderColor: tint, borderRadius: 3, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: size * 0.45, height: size * 0.45, borderRadius: size, backgroundColor: tint }} />
    </View>
  );
}
