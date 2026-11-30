import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "spinach-pea-soup",
  emoji: "🥬",
  title: "Spinach Pea Soup",
  description: "Green peas and fresh spinach blended into a vivid green soup, brightened with lemon. Ready in 20 minutes.",
  cuisine: "continental",
  dishType: "soup",
  mealTypes: ["lunch", "dinner"],
  servings: 2,
  prepMinutes: 10,
  cookMinutes: 15,
  difficulty: "easy",
  costBand: "low",
  lifestyle: ["one_pot"],
  ingredients: [
    {"ingredient": "olive_oil", "quantity": 2, "unit": "tsp"},
    {"ingredient": "onion", "quantity": 1, "unit": "piece", "note": "chopped"},
    {"ingredient": "green_peas", "quantity": 250, "unit": "g"},
    {"ingredient": "water", "quantity": 500, "unit": "ml"},
    {"ingredient": "salt", "quantity": 0.5, "unit": "tsp"},
    {"ingredient": "spinach", "quantity": 100, "unit": "g"},
    {"ingredient": "lemon_juice", "quantity": 10, "unit": "ml"},
  ],
  steps: [
    {"text": "Sauté the onion in the oil.", "minutes": 4},
    {"text": "Add the peas, water and salt; simmer 5 minutes.", "minutes": 5},
    {"text": "Add the spinach to wilt, blend and finish with lemon.", "minutes": 2},
  ],
  tips: ["For deeper flavour use low-salt vegetable stock instead of water, and reduce the salt."],
  substitutions: [],
  review: DRAFT,
});
