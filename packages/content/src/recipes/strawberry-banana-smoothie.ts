import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: 'strawberry-banana-smoothie',
  emoji: '🍓',
  title: 'Strawberry Banana Smoothie',
  description: 'The classic pairing of strawberries and banana, blended with milk and a spoon of chia seeds.',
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
    { ingredient: 'strawberries', quantity: 1.5, unit: 'cup', note: 'hulled' },
    { ingredient: 'banana', quantity: 1, unit: 'piece' },
    { ingredient: 'milk', quantity: 250, unit: 'ml' },
    { ingredient: 'chia_seeds', quantity: 1, unit: 'tbsp' },
  ],
  steps: [
    {"text": "Hull the strawberries and break the banana into pieces."},
    {"text": "Put the strawberries, banana, milk and chia seeds in a blender."},
    {"text": "Blend on high for 45–60 seconds until completely smooth. Add a splash more milk if it is too thick to pour. Let it stand 2 minutes so the chia seeds swell.", "minutes": 3},
  ],
  tips: ['Freeze sliced over-ripe bananas — they make every smoothie creamier.'],
  substitutions: [{ ingredient: 'milk', with: 'Plant milk', note: 'Makes it vegan.' }],
  review: DRAFT,
});
