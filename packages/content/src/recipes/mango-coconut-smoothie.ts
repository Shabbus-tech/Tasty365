import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: 'mango-coconut-smoothie',
  emoji: '🥥',
  title: 'Mango Coconut Smoothie',
  description: 'Mango blended with coconut milk, lime and chia seeds — a tropical, dairy-free smoothie.',
  cuisine: 'indian_fusion',
  dishType: 'smoothie',
  mealTypes: ['breakfast', 'snack'],
  servings: 2,
  prepMinutes: 10,
  cookMinutes: 0,
  difficulty: 'easy',
  costBand: 'medium',
  lifestyle: ['beginner_friendly'],
  ingredients: [
    { ingredient: 'mango', quantity: 1.5, unit: 'cup', note: 'ripe, chopped' },
    { ingredient: 'coconut_milk', quantity: 100, unit: 'ml' },
    { ingredient: 'water', quantity: 200, unit: 'ml', note: 'cold' },
    { ingredient: 'lime_juice', quantity: 10, unit: 'ml' },
    { ingredient: 'chia_seeds', quantity: 1, unit: 'tbsp' },
  ],
  steps: [
    { text: 'Chop the mango flesh.' },
    { text: 'Add the mango, coconut milk, water and lime juice to a blender.' },
    { text: 'Blend on high for 45–60 seconds until completely smooth. Add a splash more liquid if it is too thick to pour.' },
    { text: 'Stir in the chia seeds and leave for 2 minutes before serving.' },
  ],
  tips: ['Coconut milk is rich — this small amount gives flavour without too much fat.'],
  substitutions: [{ ingredient: 'coconut_milk', with: 'Plant milk', note: 'Lighter; also suits a coconut allergy.' }],
  review: DRAFT,
});
