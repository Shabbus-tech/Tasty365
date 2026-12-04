import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: 'watermelon-mint-smoothie',
  emoji: '🍉',
  title: 'Watermelon Mint Smoothie',
  description: 'Watermelon, strawberries, fresh mint and lime with a pinch of black pepper — a light, refreshing summer cooler.',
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
    { ingredient: 'watermelon', quantity: 3, unit: 'cup', note: 'cubed, seeds removed' },
    { ingredient: 'strawberries', quantity: 0.5, unit: 'cup', note: 'hulled' },
    { ingredient: 'mint_leaves', quantity: 2, unit: 'tbsp' },
    { ingredient: 'lime_juice', quantity: 15, unit: 'ml' },
    { ingredient: 'black_pepper', quantity: 1, unit: 'pinch' },
  ],
  steps: [
    { text: 'Remove as many watermelon seeds as you can.' },
    { text: 'Add the watermelon, strawberries, mint, lime juice and pepper to a blender.' },
    { text: 'Blend for 20–30 seconds — watermelon needs no added liquid.' },
    { text: 'Serve immediately over a few ice cubes if you like.' },
  ],
  tips: ['Freeze watermelon cubes for a slushy texture on very hot days.'],
  substitutions: [{ ingredient: 'strawberries', with: 'More watermelon' }],
  review: DRAFT,
});
