import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: 'apple-cinnamon-oat-smoothie',
  emoji: '🍏',
  title: 'Apple Cinnamon Oat Smoothie',
  description: 'Apple, oats, curd and cinnamon blended with walnuts — tastes like apple pie in a glass.',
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
    { ingredient: 'apple', quantity: 1, unit: 'piece', note: 'cored and chopped' },
    { ingredient: 'oats', quantity: 30, unit: 'g' },
    { ingredient: 'curd', quantity: 150, unit: 'g' },
    { ingredient: 'milk', quantity: 200, unit: 'ml' },
    { ingredient: 'cinnamon', quantity: 0.5, unit: 'tsp' },
    { ingredient: 'walnuts', quantity: 1, unit: 'tbsp' },
  ],
  steps: [
    { text: 'Pulse the oats and walnuts in the blender until finely ground.' },
    { text: 'Add the apple, curd, milk and cinnamon.' },
    { text: 'Blend on high for 45–60 seconds until completely smooth. Add a splash more liquid if it is too thick to pour.' },
    { text: 'Serve straight away.' },
  ],
  tips: ['Leave the apple peel on for extra fibre.'],
  substitutions: [{ ingredient: 'walnuts', with: 'Pumpkin or sunflower seeds', note: 'For a nut-free version.' }],
  review: DRAFT,
});
