import { Text, View } from 'react-native';
import { ComingSoon } from '@/components/coming-soon';
import { Screen } from '@/components/screen';
import { spacing, type } from '@/theme';

export default function TabScreen() {
  return (
    <Screen>
      <View style={{ gap: spacing.sm }}>
        <Text style={type.display}>Grocery List</Text>
      </View>
      <ComingSoon phase="Phase 4">A shopping list built automatically from your meal plan, with combined quantities and tick-off as you shop.</ComingSoon>
    </Screen>
  );
}
