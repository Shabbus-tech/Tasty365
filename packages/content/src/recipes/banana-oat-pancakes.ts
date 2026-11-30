import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "banana-oat-pancakes",
  emoji: "🥞",
  title: "Banana Oat Pancakes",
  description: "Three-ingredient-style pancakes made from oats, ripe banana and egg — naturally sweet with no added sugar or refined flour.",
  cuisine: "american",
  dishType: "breakfast",
  mealTypes: ["breakfast"],
  servings: 2,
  prepMinutes: 5,
  cookMinutes: 12,
  difficulty: "easy",
  costBand: "low",
  lifestyle: ["beginner_friendly", "family"],
  ingredients: [
    {"ingredient": "oats", "quantity": 80, "unit": "g"},
    {"ingredient": "banana", "quantity": 1, "unit": "piece", "note": "very ripe"},
    {"ingredient": "egg", "quantity": 2, "unit": "piece"},
    {"ingredient": "milk", "quantity": 60, "unit": "ml"},
    {"ingredient": "cooking_oil", "quantity": 1, "unit": "tsp"},
    {"ingredient": "salt", "quantity": 1, "unit": "pinch"},
    {"ingredient": "pomegranate", "quantity": 2, "unit": "tbsp", "note": "to serve", "optional": true},
  ],
  steps: [
    {"text": "Blend the oats to a coarse flour. Add the banana, eggs, milk and salt and blend until smooth. Rest 5 minutes.", "minutes": 5},
    {"text": "Lightly oil a non-stick pan on medium-low heat. Pour small ladles of batter."},
    {"text": "Cook until bubbles appear and the edges set, then flip and cook another minute. Repeat with the rest.", "minutes": 8},
  ],
  tips: ["Low heat matters — banana batter browns quickly."],
  substitutions: [
    {"ingredient": "egg", "with": "2 tbsp ground flaxseed + 6 tbsp water", "note": "Pancakes will be softer."},
  ],
  review: DRAFT,
});
