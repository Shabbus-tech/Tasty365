import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: 'pineapple-turmeric-smoothie',
  emoji: '🍍',
  title: 'Pineapple Turmeric Smoothie',
  description: 'Pineapple and banana with turmeric, ginger, black pepper and a splash of coconut milk — sunny, warming and dairy-free.',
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
    { ingredient: 'pineapple', quantity: 1.5, unit: 'cup', note: 'chopped' },
    { ingredient: 'banana', quantity: 1, unit: 'piece' },
    { ingredient: 'turmeric', quantity: 0.5, unit: 'tsp' },
    { ingredient: 'ginger', quantity: 1, unit: 'tsp', note: 'grated' },
    { ingredient: 'black_pepper', quantity: 1, unit: 'pinch' },
    { ingredient: 'coconut_milk', quantity: 80, unit: 'ml' },
    { ingredient: 'water', quantity: 200, unit: 'ml', note: 'cold' },
  ],
  steps: [
    { text: 'Add the pineapple, banana, turmeric, ginger, pepper, coconut milk and water to a blender.' },
    { text: 'Blend on high for 45–60 seconds until completely smooth. Add a splash more liquid if it is too thick to pour.' },
    { text: 'Pour into two glasses and serve.' },
  ],
  tips: ['Fresh turmeric root (a 2 cm piece, peeled) works instead of ground turmeric.'],
  substitutions: [{ ingredient: 'coconut_milk', with: 'Plant milk' }],
  review: DRAFT,
});
