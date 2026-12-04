import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: 'pumpkin-spice-smoothie',
  emoji: '🎃',
  title: 'Pumpkin Spice Smoothie',
  description: 'Steamed pumpkin with banana, milk, dates, cinnamon and nutmeg — an autumn smoothie that tastes like pumpkin pie.',
  cuisine: 'american',
  dishType: 'smoothie',
  mealTypes: ['breakfast', 'snack'],
  servings: 2,
  prepMinutes: 10,
  cookMinutes: 10,
  difficulty: 'easy',
  costBand: 'low',
  lifestyle: ['beginner_friendly'],
  ingredients: [
    { ingredient: 'pumpkin', quantity: 200, unit: 'g', note: 'peeled, steamed and cooled' },
    { ingredient: 'banana', quantity: 1, unit: 'piece' },
    { ingredient: 'milk', quantity: 300, unit: 'ml' },
    { ingredient: 'dates', quantity: 2, unit: 'piece', note: 'pitted' },
    { ingredient: 'cinnamon', quantity: 0.5, unit: 'tsp' },
    { ingredient: 'nutmeg', quantity: 1, unit: 'pinch' },
  ],
  steps: [
    { text: 'Steam the pumpkin cubes for about 10 minutes until soft, then cool completely.' },
    { text: 'Add the pumpkin, banana, milk, dates and spices to a blender.' },
    { text: 'Blend on high for 45–60 seconds until completely smooth. Add a splash more liquid if it is too thick to pour.' },
    { text: 'Serve cold, dusted with a little extra cinnamon.' },
  ],
  tips: ['Steam extra pumpkin and freeze it in portions for quick smoothies.'],
  substitutions: [{ ingredient: 'milk', with: 'Plant milk', note: 'Makes it vegan.' }],
  review: DRAFT,
});
