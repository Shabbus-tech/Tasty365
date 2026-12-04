import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: 'carrot-orange-ginger-smoothie',
  emoji: '🥕',
  title: 'Carrot Orange Ginger Smoothie',
  description: 'Sweet winter carrots, oranges, banana and ginger blended together — a bright, naturally sweet smoothie.',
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
    { ingredient: 'carrot', quantity: 2, unit: 'piece', note: 'peeled and chopped' },
    { ingredient: 'orange', quantity: 2, unit: 'piece', note: 'peeled, seeds removed' },
    { ingredient: 'banana', quantity: 1, unit: 'piece' },
    { ingredient: 'ginger', quantity: 1, unit: 'tsp', note: 'grated' },
    { ingredient: 'water', quantity: 150, unit: 'ml', note: 'cold' },
  ],
  steps: [
    { text: 'Peel and finely chop the carrots.' },
    { text: 'Blend the carrots with the water first until smooth.' },
    { text: 'Add the oranges, banana and ginger.' },
    { text: 'Blend on high for 45–60 seconds until completely smooth. Add a splash more liquid if it is too thick to pour.' },
  ],
  tips: ['Red Delhi winter carrots give the sweetest result.'],
  substitutions: [{ ingredient: 'banana', with: 'Half a cup of mango' }],
  review: DRAFT,
});
