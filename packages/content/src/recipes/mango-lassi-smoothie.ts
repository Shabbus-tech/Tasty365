import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: 'mango-lassi-smoothie',
  emoji: '🥭',
  title: 'Mango Lassi Smoothie',
  hindiTitle: 'आम लस्सी स्मूदी',
  description: 'Ripe mango blended with curd, milk and a pinch of cardamom — thick, cooling and naturally sweet without added sugar.',
  cuisine: 'punjabi',
  dishType: 'smoothie',
  mealTypes: ['breakfast', 'snack'],
  servings: 2,
  prepMinutes: 10,
  cookMinutes: 0,
  difficulty: 'easy',
  costBand: 'medium',
  lifestyle: ['beginner_friendly'],
  ingredients: [
    { ingredient: 'mango', quantity: 1.5, unit: 'cup', note: 'ripe, chopped' },
    { ingredient: 'curd', quantity: 200, unit: 'g', note: 'chilled' },
    { ingredient: 'milk', quantity: 150, unit: 'ml' },
    { ingredient: 'cardamom', quantity: 0.25, unit: 'tsp' },
  ],
  steps: [
    { text: 'Peel the mango and chop the flesh; you need about 1½ cups.' },
    { text: 'Put the mango, curd, milk and cardamom in a blender.' },
    { text: 'Blend on high for 45–60 seconds until completely smooth. Add a splash more liquid if it is too thick to pour.' },
    { text: 'Pour into two glasses and serve cold.' },
  ],
  tips: ['Very ripe Alphonso or Kesar mangoes need no sweetener at all.', 'Frozen mango cubes make it thick and frosty without ice.'],
  substitutions: [{ ingredient: 'curd', with: 'Thick plant-based yogurt', note: 'Use with plant milk for a dairy-free version.' }],
  review: DRAFT,
});
