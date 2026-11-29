import { Text, View } from 'react-native';
import { ComingSoon } from '@/components/coming-soon';
import { Screen } from '@/components/screen';
import { spacing, type } from '@/theme';

export default function TabScreen() {
  return (
    <Screen>
      <View style={{ gap: spacing.sm }}>
        <Text style={type.display}>Discover</Text>
      </View>
      <ComingSoon phase="Phase 3">Search healthy Indian recipes by diet, cuisine, meal, cooking time and health goal, with a full nutrition panel on every recipe.</ComingSoon>
    </Screen>
  );
}
