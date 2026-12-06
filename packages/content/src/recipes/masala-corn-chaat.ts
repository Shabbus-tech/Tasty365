import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "masala-corn-chaat",
  emoji: "🌽",
  title: "Masala Corn Chaat",
  hindiTitle: "मसाला कॉर्न चाट",
  description: "Steamed sweet corn tossed with onion, tomato, chilli, lemon and coriander. A five-minute evening snack.",
  cuisine: "north_indian",
  dishType: "snack",
  mealTypes: ["snack"],
  servings: 2,
  prepMinutes: 5,
  cookMinutes: 5,
  difficulty: "easy",
  costBand: "low",
  lifestyle: ["beginner_friendly"],
  ingredients: [
    {"ingredient": "sweet_corn", "quantity": 200, "unit": "g", "note": "kernels"},
    {"ingredient": "onion", "quantity": 0.5, "unit": "piece", "note": "finely chopped"},
    {"ingredient": "tomato", "quantity": 0.5, "unit": "piece", "note": "finely chopped"},
    {"ingredient": "green_chili", "quantity": 0.5, "unit": "piece", "note": "finely chopped"},
    {"ingredient": "lemon_juice", "quantity": 15, "unit": "ml"},
    {"ingredient": "red_chili_powder", "quantity": 0.25, "unit": "tsp"},
    {"ingredient": "cumin_seeds", "quantity": 0.5, "unit": "tsp", "note": "roasted and crushed"},
    {"ingredient": "salt", "quantity": 0.5, "unit": "tsp"},
    {"ingredient": "coriander_leaves", "quantity": 1, "unit": "tbsp", "note": "chopped"},
  ],
  steps: [
    {"text": "Boil or steam the sweet corn for 5 minutes until tender, then drain well.", "minutes": 5},
    {"text": "While still warm, toss the corn with the onion, tomato, green chilli, lemon juice, red chilli powder, crushed cumin, salt and coriander leaves. Taste and add more lemon if you like.", "minutes": 2},
  ],
  tips: ["A teaspoon of butter or ghee on the hot corn makes it richer."],
  substitutions: [
  ],
  review: DRAFT,
});
