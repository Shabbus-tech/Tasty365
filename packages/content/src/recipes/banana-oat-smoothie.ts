import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: 'banana-oat-smoothie',
  emoji: '🍌',
  title: 'Banana Oat Breakfast Smoothie',
  description: 'Banana, rolled oats, milk and a spoon of peanut butter — a filling, budget-friendly breakfast in a glass.',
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
    { ingredient: 'banana', quantity: 2, unit: 'piece', note: 'ripe' },
    { ingredient: 'oats', quantity: 30, unit: 'g' },
    { ingredient: 'milk', quantity: 350, unit: 'ml' },
    { ingredient: 'peanut_butter', quantity: 1, unit: 'tbsp' },
    { ingredient: 'cinnamon', quantity: 0.25, unit: 'tsp' },
  ],
  steps: [
    { text: 'Put the oats in the blender first and pulse a few times to break them up.' },
    { text: 'Add the banana, milk, peanut butter and cinnamon.' },
    { text: 'Blend on high for 45–60 seconds until completely smooth. Add a splash more liquid if it is too thick to pour.' },
    { text: 'Serve straight away; the oats thicken it as it stands.' },
  ],
  tips: ['Soak the oats in the milk for 10 minutes first for an extra-smooth texture.'],
  substitutions: [{ ingredient: 'milk', with: 'Plant milk', note: 'Makes it dairy-free and vegan.' }, { ingredient: 'peanut_butter', with: 'Sunflower-seed butter', note: 'For a peanut-free version.' }],
  review: DRAFT,
});
