import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: 'beetroot-berry-smoothie',
  emoji: '❤️',
  title: 'Beetroot Berry Smoothie',
  description: 'Raw beetroot with strawberries, apple and ginger — a vivid, earthy-sweet smoothie.',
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
    { ingredient: 'beetroot', quantity: 0.5, unit: 'piece', note: 'peeled and grated' },
    { ingredient: 'strawberries', quantity: 1, unit: 'cup', note: 'hulled' },
    { ingredient: 'apple', quantity: 1, unit: 'piece', note: 'cored and chopped' },
    { ingredient: 'ginger', quantity: 1, unit: 'tsp', note: 'grated' },
    { ingredient: 'lime_juice', quantity: 10, unit: 'ml' },
    { ingredient: 'water', quantity: 250, unit: 'ml', note: 'cold' },
  ],
  steps: [
    { text: 'Peel and grate the beetroot; grating helps the blender make it smooth.' },
    { text: 'Add the beetroot, strawberries, apple, ginger, lime juice and water to a blender.' },
    { text: 'Blend on high for 45–60 seconds until completely smooth. Add a splash more liquid if it is too thick to pour.' },
    { text: 'Serve straight away.' },
  ],
  tips: ['Beetroot stains — rinse the blender jar soon after using it.'],
  substitutions: [{ ingredient: 'strawberries', with: 'Pomegranate seeds' }],
  review: DRAFT,
});
