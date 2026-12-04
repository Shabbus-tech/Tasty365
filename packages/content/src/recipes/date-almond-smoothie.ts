import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: 'date-almond-smoothie',
  emoji: '🌰',
  title: 'Date and Almond Smoothie',
  hindiTitle: 'खजूर बादाम स्मूदी',
  description: 'Soaked almonds and dates blended with milk, banana and cardamom — a rich, creamy smoothie sweetened only with dates.',
  cuisine: 'indian_fusion',
  dishType: 'smoothie',
  mealTypes: ['breakfast', 'snack'],
  servings: 2,
  prepMinutes: 10,
  cookMinutes: 0,
  difficulty: 'easy',
  costBand: 'medium',
  lifestyle: ['beginner_friendly'],
  ingredients: [
    { ingredient: 'almonds', quantity: 16, unit: 'piece', note: 'soaked overnight and peeled' },
    { ingredient: 'dates', quantity: 3, unit: 'piece', note: 'pitted' },
    { ingredient: 'banana', quantity: 1, unit: 'piece' },
    { ingredient: 'milk', quantity: 400, unit: 'ml' },
    { ingredient: 'cardamom', quantity: 1, unit: 'pinch' },
  ],
  steps: [
    { text: 'Soak the almonds overnight (or in hot water for 30 minutes) and slip off the skins.' },
    { text: 'Blend the almonds and dates with a little of the milk to a smooth paste.' },
    { text: 'Add the banana, remaining milk and cardamom.' },
    { text: 'Blend on high for 45–60 seconds until completely smooth. Add a splash more liquid if it is too thick to pour.' },
  ],
  tips: ['Soaking makes the almonds easier to blend and gives a silky texture.'],
  substitutions: [{ ingredient: 'milk', with: 'Plant milk', note: 'Makes it vegan.' }],
  review: DRAFT,
});
