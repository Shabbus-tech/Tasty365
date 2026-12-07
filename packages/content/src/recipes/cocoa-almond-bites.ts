import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: 'cocoa-almond-bites',
  emoji: '🍫',
  title: 'Cocoa Almond Coconut Bites',
  description: 'No-cook chocolatey bites of almonds, walnuts, coconut and cocoa, held together with just two dates for the whole batch.',
  cuisine: 'indian_fusion',
  dishType: 'dessert',
  mealTypes: ['snack'],
  servings: 8,
  prepMinutes: 20,
  cookMinutes: 0,
  difficulty: 'easy',
  costBand: 'high',
  lifestyle: ['meal_prep', 'tiffin', 'beginner_friendly'],
  ingredients: [
    { ingredient: 'almonds', quantity: 80, unit: 'g' },
    { ingredient: 'walnuts', quantity: 40, unit: 'g' },
    { ingredient: 'fresh_coconut', quantity: 40, unit: 'g' },
    { ingredient: 'cocoa_powder', quantity: 2, unit: 'tbsp' },
    { ingredient: 'dates', quantity: 2, unit: 'piece' },
    { ingredient: 'cardamom', quantity: 0.25, unit: 'tsp' },
  ],
  steps: [
    { text: 'Grind the almonds and walnuts in a mixer to a fine crumb, in short pulses so they don’t turn oily.' },
    { text: 'Add the dates, coconut, cocoa and cardamom. Grind until the mixture clumps when pressed.' },
    { text: 'Press tablespoons of the mixture firmly and roll into 16 small balls.' },
    { text: 'Chill for 20 minutes to firm up. Serve 2 bites per person.' },
  ],
  tips: ['Keep them in the fridge and eat within 4 days: fresh coconut doesn’t keep long.', 'If the mixture won’t hold, add a teaspoon of water and grind again.'],
  substitutions: [],
  review: DRAFT,
});
