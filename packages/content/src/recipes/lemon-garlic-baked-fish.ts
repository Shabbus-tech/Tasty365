import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "lemon-garlic-baked-fish",
  emoji: "🍋",
  title: "Lemon Garlic Baked Fish",
  description: "Tilapia fillets baked on a bed of zucchini and tomato with olive oil, garlic, lemon and parsley. Ready in 25 minutes.",
  cuisine: "mediterranean",
  dishType: "main",
  mealTypes: ["lunch", "dinner"],
  servings: 2,
  prepMinutes: 10,
  cookMinutes: 15,
  difficulty: "easy",
  costBand: "medium",
  lifestyle: ["one_pot", "beginner_friendly"],
  ingredients: [
    {"ingredient": "tilapia", "quantity": 2, "unit": "piece"},
    {"ingredient": "olive_oil", "quantity": 1, "unit": "tbsp"},
    {"ingredient": "garlic", "quantity": 3, "unit": "piece", "note": "sliced"},
    {"ingredient": "lemon_juice", "quantity": 20, "unit": "ml"},
    {"ingredient": "zucchini", "quantity": 1, "unit": "piece", "note": "sliced"},
    {"ingredient": "tomato", "quantity": 2, "unit": "piece", "note": "in wedges"},
    {"ingredient": "salt", "quantity": 0.5, "unit": "tsp"},
    {"ingredient": "black_pepper", "quantity": 0.5, "unit": "tsp"},
    {"ingredient": "oregano", "quantity": 0.5, "unit": "tsp"},
    {"ingredient": "parsley", "quantity": 2, "unit": "tbsp", "note": "chopped"},
  ],
  steps: [
    {"text": "Heat the oven to 200 °C. Toss the zucchini and tomatoes with half the olive oil and half the salt in a baking dish."},
    {"text": "Lay the tilapia on top. Mix the rest of the olive oil and salt with the garlic, lemon juice, oregano and black pepper and spoon over the fish."},
    {"text": "Bake 12–15 minutes, until the fish flakes easily. Scatter the parsley on top.", "minutes": 15},
  ],
  tips: [],
  substitutions: [
    {"ingredient": "tilapia", "with": "Basa or any white fish fillet"},
  ],
  review: DRAFT,
});
