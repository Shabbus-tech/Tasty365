import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: 'green-pineapple-smoothie',
  emoji: '🥬',
  title: 'Green Spinach Pineapple Smoothie',
  description: 'Spinach, pineapple, banana and cucumber with lime — a fresh green smoothie where the fruit hides the greens.',
  cuisine: 'american',
  dishType: 'smoothie',
  mealTypes: ['breakfast', 'snack'],
  servings: 2,
  prepMinutes: 10,
  cookMinutes: 0,
  difficulty: 'easy',
  costBand: 'low',
  lifestyle: ['beginner_friendly'],
  ingredients: [
    { ingredient: 'spinach', quantity: 40, unit: 'g', note: 'washed' },
    { ingredient: 'pineapple', quantity: 1, unit: 'cup', note: 'chopped' },
    { ingredient: 'banana', quantity: 1, unit: 'piece' },
    { ingredient: 'cucumber', quantity: 100, unit: 'g', note: 'chopped' },
    { ingredient: 'lime_juice', quantity: 10, unit: 'ml' },
    { ingredient: 'water', quantity: 200, unit: 'ml', note: 'cold' },
  ],
  steps: [
    { text: 'Wash the spinach well and chop the cucumber.' },
    { text: 'Blend the spinach with the water first until no leaf pieces remain.' },
    { text: 'Add the pineapple, banana, cucumber and lime juice.' },
    { text: 'Blend on high for 45–60 seconds until completely smooth. Add a splash more liquid if it is too thick to pour.' },
  ],
  tips: ['Blending the greens with the liquid first is the secret to a smooth green smoothie.'],
  substitutions: [{ ingredient: 'spinach', with: 'Kale', note: 'Remove the tough stems first.' }],
  review: DRAFT,
});
