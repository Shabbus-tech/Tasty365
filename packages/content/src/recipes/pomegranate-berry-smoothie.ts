import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: 'pomegranate-berry-smoothie',
  emoji: '🍒',
  title: 'Pomegranate Strawberry Smoothie',
  hindiTitle: 'अनार स्ट्रॉबेरी स्मूदी',
  description: 'Pomegranate seeds and strawberries blended with curd — a tangy, rosy smoothie for winter mornings.',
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
    { ingredient: 'pomegranate', quantity: 0.5, unit: 'cup', note: 'seeds' },
    { ingredient: 'strawberries', quantity: 1, unit: 'cup', note: 'hulled' },
    { ingredient: 'curd', quantity: 200, unit: 'g' },
    { ingredient: 'milk', quantity: 100, unit: 'ml' },
  ],
  steps: [
    { text: 'Blend the pomegranate seeds with the milk first, then strain if you prefer it without seed bits.' },
    { text: 'Return to the blender with the strawberries and curd.' },
    { text: 'Blend on high for 45–60 seconds until completely smooth. Add a splash more liquid if it is too thick to pour.' },
    { text: 'Serve cold.' },
  ],
  tips: ['Straining is optional — unstrained keeps all the fibre.'],
  substitutions: [{ ingredient: 'curd', with: 'Thick plant-based yogurt', note: 'Dairy-free; use plant milk too.' }],
  review: DRAFT,
});
