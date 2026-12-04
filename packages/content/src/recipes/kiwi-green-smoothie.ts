import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: 'kiwi-green-smoothie',
  emoji: '🥝',
  title: 'Kiwi Cucumber Green Smoothie',
  description: 'Kiwi, spinach, cucumber, apple and mint — a tangy, refreshing green smoothie that is light on calories.',
  cuisine: 'american',
  dishType: 'smoothie',
  mealTypes: ['breakfast', 'snack'],
  servings: 2,
  prepMinutes: 10,
  cookMinutes: 0,
  difficulty: 'easy',
  costBand: 'high',
  lifestyle: ['beginner_friendly'],
  ingredients: [
    { ingredient: 'kiwi', quantity: 2, unit: 'piece', note: 'peeled' },
    { ingredient: 'spinach', quantity: 30, unit: 'g', note: 'washed' },
    { ingredient: 'cucumber', quantity: 100, unit: 'g', note: 'chopped' },
    { ingredient: 'apple', quantity: 1, unit: 'piece', note: 'cored and chopped' },
    { ingredient: 'mint_leaves', quantity: 1, unit: 'tbsp' },
    { ingredient: 'water', quantity: 200, unit: 'ml', note: 'cold' },
  ],
  steps: [
    { text: 'Blend the spinach and mint with the water until no leaf pieces remain.' },
    { text: 'Add the kiwi, cucumber and apple.' },
    { text: 'Blend on high for 45–60 seconds until completely smooth. Add a splash more liquid if it is too thick to pour.' },
    { text: 'Serve cold.' },
  ],
  tips: ['Do not over-blend kiwi seeds for too long or they can turn slightly bitter.'],
  substitutions: [{ ingredient: 'kiwi', with: 'Pineapple' }],
  review: DRAFT,
});
