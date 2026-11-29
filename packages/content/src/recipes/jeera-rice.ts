import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: 'jeera-rice',
  emoji: '🍚',
  title: 'Jeera Rice',
  hindiTitle: 'जीरा राइस',
  description: 'Fluffy basmati-style rice tempered with cumin seeds and ghee. The simplest upgrade for any dal or curry.',
  cuisine: 'north_indian',
  mealTypes: ['lunch', 'dinner'],
  servings: 4,
  prepMinutes: 5,
  cookMinutes: 20,
  difficulty: 'easy',
  costBand: 'low',
  lifestyle: ['beginner_friendly', 'one_pot'],
  ingredients: [
    { ingredient: 'rice', quantity: 200, unit: 'g', note: 'rinsed and soaked 20 minutes' },
    { ingredient: 'ghee', quantity: 1, unit: 'tbsp' },
    { ingredient: 'cumin_seeds', quantity: 1.5, unit: 'tsp' },
    { ingredient: 'bay_leaf', quantity: 1, unit: 'piece' },
    { ingredient: 'salt', quantity: 0.75, unit: 'tsp' },
    { ingredient: 'water', quantity: 400, unit: 'ml' },
  ],
  steps: [
    { text: 'Heat the ghee in a pot, add the bay leaf and cumin seeds and let them crackle.', minutes: 1 },
    { text: 'Add the drained rice and stir gently for a minute to coat each grain.', minutes: 1 },
    { text: 'Add the water and salt and bring to a boil.', minutes: 4 },
    { text: 'Cover and cook on the lowest heat until the water is absorbed, then rest 5 minutes before fluffing with a fork.', minutes: 15 },
  ],
  tips: ['Jain-friendly as written.'],
  substitutions: [{ ingredient: 'rice', with: 'Brown rice', note: 'More fibre; use 500 ml water and cook 35–40 minutes.' }],
  review: DRAFT,
});
