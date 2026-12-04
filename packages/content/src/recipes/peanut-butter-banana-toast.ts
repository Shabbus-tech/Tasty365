import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: 'peanut-butter-banana-toast',
  emoji: '🥜',
  title: 'Peanut Butter Banana Toast',
  description: 'Toasted whole-wheat bread with unsalted peanut butter, banana and a sprinkle of chia — a five-minute breakfast.',
  cuisine: 'american',
  dishType: 'breakfast',
  mealTypes: ['breakfast', 'snack'],
  servings: 1,
  prepMinutes: 5,
  cookMinutes: 2,
  difficulty: 'easy',
  costBand: 'low',
  lifestyle: ['beginner_friendly'],
  ingredients: [
    { ingredient: 'wholewheat_bread', quantity: 2, unit: 'piece' },
    { ingredient: 'peanut_butter', quantity: 1.5, unit: 'tbsp' },
    { ingredient: 'banana', quantity: 1, unit: 'piece', note: 'sliced' },
    { ingredient: 'chia_seeds', quantity: 1, unit: 'tsp' },
    { ingredient: 'cinnamon', quantity: 1, unit: 'pinch', optional: true },
  ],
  steps: [
    { text: 'Toast the bread until crisp.', minutes: 2 },
    { text: 'Spread with peanut butter while still warm.' },
    { text: 'Top with banana slices, chia seeds and a pinch of cinnamon.' },
  ],
  tips: ['Choose a peanut butter with only peanuts (and maybe salt) on the label — no added sugar or palm oil.'],
  substitutions: [{ ingredient: 'peanut_butter', with: 'Sunflower seed butter', note: 'For a peanut allergy; check the label for nuts.' }],
  review: DRAFT,
});
