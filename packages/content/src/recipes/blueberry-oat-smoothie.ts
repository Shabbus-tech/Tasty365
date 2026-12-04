import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: 'blueberry-oat-smoothie',
  emoji: '🫐',
  title: 'Blueberry Oat Smoothie',
  description: 'Blueberries, oats, curd and ground flax seeds — a breakfast smoothie with a deep purple colour.',
  cuisine: 'american',
  dishType: 'smoothie',
  mealTypes: ['breakfast', 'snack'],
  servings: 2,
  prepMinutes: 10,
  cookMinutes: 0,
  difficulty: 'easy',
  costBand: 'high',
  lifestyle: ['beginner_friendly'],
  ingredients: [
    { ingredient: 'blueberries', quantity: 1, unit: 'cup', note: 'fresh or frozen' },
    { ingredient: 'oats', quantity: 30, unit: 'g' },
    { ingredient: 'curd', quantity: 150, unit: 'g' },
    { ingredient: 'milk', quantity: 200, unit: 'ml' },
    { ingredient: 'flax_seeds', quantity: 1, unit: 'tbsp', note: 'ground' },
    { ingredient: 'honey', quantity: 1, unit: 'tsp', optional: true },
  ],
  steps: [
    { text: 'Pulse the oats in the blender until fine.' },
    { text: 'Add the blueberries, curd, milk and flax seeds; add honey only if needed.' },
    { text: 'Blend on high for 45–60 seconds until completely smooth. Add a splash more liquid if it is too thick to pour.' },
    { text: 'Serve straight away.' },
  ],
  tips: ['Buy flax seeds ready-ground, or grind them yourself — whole seeds pass through undigested.'],
  substitutions: [{ ingredient: 'blueberries', with: 'Strawberries or a mix of berries' }],
  review: DRAFT,
});
