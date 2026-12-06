import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: 'papaya-orange-smoothie',
  emoji: '🧡',
  title: 'Papaya Orange Ginger Smoothie',
  description: 'Ripe papaya and orange with fresh ginger and lime — a light, fruity and dairy-free smoothie.',
  cuisine: 'indian_fusion',
  dishType: 'smoothie',
  mealTypes: ['breakfast', 'snack'],
  servings: 2,
  prepMinutes: 10,
  cookMinutes: 0,
  difficulty: 'easy',
  costBand: 'low',
  lifestyle: ['beginner_friendly'],
  ingredients: [
    { ingredient: 'papaya', quantity: 1.5, unit: 'cup', note: 'ripe, cubed' },
    { ingredient: 'orange', quantity: 2, unit: 'piece', note: 'peeled, seeds removed' },
    { ingredient: 'ginger', quantity: 1, unit: 'tsp', note: 'grated' },
    { ingredient: 'lime_juice', quantity: 10, unit: 'ml' },
    { ingredient: 'water', quantity: 100, unit: 'ml', note: 'cold' },
  ],
  steps: [
    {"text": "Peel and seed the papaya and cut it into cubes. Peel the oranges, separate the segments and remove any seeds."},
    {"text": "Put the papaya, oranges, ginger, lime juice and cold water in a blender."},
    {"text": "Blend on high for 45–60 seconds until completely smooth. Add a splash more water if it is too thick to pour.", "minutes": 1},
  ],
  tips: ['Chill the papaya beforehand for a refreshing summer drink.'],
  substitutions: [{ ingredient: 'ginger', with: 'A pinch of black salt and roasted cumin', note: 'For a chatpata twist; also suitable for Jain diets.' }],
  review: DRAFT,
});
