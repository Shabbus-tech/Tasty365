import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: 'chia-pudding',
  emoji: '🍮',
  title: 'Chia Seed Pudding with Fruit',
  description: 'Chia seeds soaked overnight in milk with a little honey, topped with banana and pomegranate — no cooking needed.',
  cuisine: 'american',
  dishType: 'breakfast',
  mealTypes: ['breakfast', 'snack'],
  servings: 2,
  prepMinutes: 10,
  cookMinutes: 0,
  difficulty: 'easy',
  costBand: 'medium',
  lifestyle: ['meal_prep', 'beginner_friendly'],
  ingredients: [
    { ingredient: 'chia_seeds', quantity: 4, unit: 'tbsp' },
    { ingredient: 'milk', quantity: 300, unit: 'ml' },
    { ingredient: 'honey', quantity: 2, unit: 'tsp' },
    { ingredient: 'cinnamon', quantity: 0.25, unit: 'tsp' },
    { ingredient: 'banana', quantity: 1, unit: 'piece', note: 'sliced' },
    { ingredient: 'pomegranate', quantity: 40, unit: 'g', note: 'seeds' },
  ],
  steps: [
    { text: 'Whisk the chia seeds, milk, honey and cinnamon in a bowl or jar.' },
    { text: 'Wait 10 minutes and whisk again to break up any clumps.', minutes: 10 },
    { text: 'Cover and refrigerate for at least 4 hours or overnight, until thick and spoonable.' },
    { text: 'Divide into two bowls and top with banana and pomegranate.' },
  ],
  tips: ['Keeps for 3 days in the fridge — make a batch for the week and add fruit each morning.'],
  substitutions: [{ ingredient: 'milk', with: 'Plant-based milk', note: 'Makes it dairy-free; use maple syrup instead of honey for vegan.' }],
  review: DRAFT,
});
