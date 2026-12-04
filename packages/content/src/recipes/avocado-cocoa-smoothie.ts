import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: 'avocado-cocoa-smoothie',
  emoji: '🥑',
  title: 'Avocado Cocoa Smoothie',
  description: 'Creamy avocado, banana, cocoa and dates blended with plant milk — a velvety chocolate smoothie with no added sugar.',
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
    { ingredient: 'avocado', quantity: 0.5, unit: 'piece', note: 'ripe' },
    { ingredient: 'banana', quantity: 1, unit: 'piece' },
    { ingredient: 'cocoa_powder', quantity: 1, unit: 'tbsp' },
    { ingredient: 'dates', quantity: 2, unit: 'piece', note: 'pitted' },
    { ingredient: 'plant_milk', quantity: 300, unit: 'ml' },
  ],
  steps: [
    { text: 'Scoop out the avocado flesh.' },
    { text: 'Add the avocado, banana, cocoa, dates and plant milk to a blender.' },
    { text: 'Blend on high for 45–60 seconds until completely smooth. Add a splash more liquid if it is too thick to pour.' },
    { text: 'Serve cold.' },
  ],
  tips: ['You will not taste the avocado — it simply makes the smoothie creamy.'],
  substitutions: [{ ingredient: 'plant_milk', with: 'Milk', note: 'No longer vegan.' }],
  review: DRAFT,
});
