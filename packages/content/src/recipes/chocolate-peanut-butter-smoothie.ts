import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: 'chocolate-peanut-butter-smoothie',
  emoji: '🍫',
  title: 'Chocolate Peanut Butter Smoothie',
  description: 'Banana, cocoa, peanut butter and dates with plant milk — tastes like a milkshake, sweetened only with fruit.',
  cuisine: 'american',
  dishType: 'smoothie',
  mealTypes: ['breakfast', 'snack'],
  servings: 2,
  prepMinutes: 10,
  cookMinutes: 0,
  difficulty: 'easy',
  costBand: 'medium',
  lifestyle: ['beginner_friendly'],
  ingredients: [
    { ingredient: 'banana', quantity: 2, unit: 'piece', note: 'ripe' },
    { ingredient: 'peanut_butter', quantity: 2, unit: 'tbsp' },
    { ingredient: 'cocoa_powder', quantity: 1, unit: 'tbsp' },
    { ingredient: 'dates', quantity: 2, unit: 'piece', note: 'pitted' },
    { ingredient: 'plant_milk', quantity: 350, unit: 'ml' },
  ],
  steps: [
    { text: 'If the dates are firm, soak them in a little hot water for 10 minutes and drain.' },
    { text: 'Add the banana, peanut butter, cocoa, dates and plant milk to a blender.' },
    { text: 'Blend on high for 45–60 seconds until completely smooth. Add a splash more liquid if it is too thick to pour.' },
    { text: 'Serve cold.' },
  ],
  tips: ['Use frozen banana for a thick, ice-cream-like texture.'],
  substitutions: [{ ingredient: 'plant_milk', with: 'Milk', note: 'No longer vegan.' }],
  review: DRAFT,
});
