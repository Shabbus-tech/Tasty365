import { Text, View } from 'react-native';
import { ComingSoon } from '@/components/coming-soon';
import { Screen } from '@/components/screen';
import { spacing, type } from '@/theme';

export default function TabScreen() {
  return (
    <Screen>
      <View style={{ gap: spacing.sm }}>
        <Text style={type.display}>Meal Planner</Text>
      </View>
      <ComingSoon phase="Phase 4">Plan breakfast, lunch, dinner and snacks for the week, adjust servings for your household, and share the plan with your cook.</ComingSoon>
    </Screen>
  );
}
