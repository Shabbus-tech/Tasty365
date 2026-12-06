import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: 'tofu-berry-protein-smoothie',
  emoji: '💪',
  title: 'Tofu Berry Protein Smoothie',
  description: 'Tofu blended with berries, banana and plant milk — a high-protein vegan smoothie.',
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
    { ingredient: 'tofu', quantity: 150, unit: 'g', note: 'silken or soft works best' },
    { ingredient: 'strawberries', quantity: 1, unit: 'cup', note: 'hulled' },
    { ingredient: 'blueberries', quantity: 0.5, unit: 'cup' },
    { ingredient: 'banana', quantity: 1, unit: 'piece' },
    { ingredient: 'plant_milk', quantity: 250, unit: 'ml' },
  ],
  steps: [
    {"text": "Drain the tofu and break it into pieces."},
    {"text": "Put the tofu, strawberries, blueberries, banana and plant milk in a blender."},
    {"text": "Blend on high for 45–60 seconds until completely smooth. Add a splash more plant milk if it is too thick to pour. Serve straight away.", "minutes": 1},
  ],
  tips: ['Silken tofu blends the smoothest; firm tofu works but needs a little longer.'],
  substitutions: [{ ingredient: 'tofu', with: 'Thick curd', note: 'No longer vegan.' }],
  review: DRAFT,
});
