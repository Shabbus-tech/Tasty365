import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: 'berry-curd-smoothie',
  emoji: '🫐',
  title: 'Mixed Berry Curd Smoothie',
  description: 'Strawberries and blueberries blended with curd and a little honey — tangy, bright and quick to make.',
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
    { ingredient: 'strawberries', quantity: 1, unit: 'cup', note: 'hulled; fresh or frozen' },
    { ingredient: 'blueberries', quantity: 0.5, unit: 'cup', note: 'fresh or frozen' },
    { ingredient: 'curd', quantity: 200, unit: 'g' },
    { ingredient: 'milk', quantity: 100, unit: 'ml' },
    { ingredient: 'honey', quantity: 1, unit: 'tsp', optional: true },
  ],
  steps: [
    {"text": "Hull the strawberries if fresh."},
    {"text": "Put the strawberries, blueberries, curd and milk in a blender. Add the honey only if the berries are tart."},
    {"text": "Blend on high for 45–60 seconds until completely smooth. Add a splash more milk if it is too thick to pour. Pour into two glasses.", "minutes": 1},
  ],
  tips: ['Frozen berries are often cheaper than fresh and make the smoothie thick and cold.'],
  substitutions: [{ ingredient: 'blueberries', with: 'More strawberries or pomegranate seeds' }],
  review: DRAFT,
});
