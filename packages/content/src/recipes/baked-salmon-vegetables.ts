import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "baked-salmon-vegetables",
  emoji: "🍣",
  title: "Sheet-Pan Salmon & Vegetables",
  description: "Salmon roasted alongside broccoli and carrots with lemon and garlic. Rich in omega-3 fats and done on one tray.",
  cuisine: "continental",
  dishType: "main",
  mealTypes: ["lunch", "dinner"],
  servings: 2,
  prepMinutes: 10,
  cookMinutes: 18,
  difficulty: "easy",
  costBand: "high",
  lifestyle: ["one_pot", "beginner_friendly"],
  ingredients: [
    {"ingredient": "salmon", "quantity": 300, "unit": "g", "note": "2 fillets"},
    {"ingredient": "broccoli", "quantity": 2, "unit": "cup", "note": "florets"},
    {"ingredient": "carrot", "quantity": 2, "unit": "piece", "note": "in batons"},
    {"ingredient": "olive_oil", "quantity": 1, "unit": "tbsp"},
    {"ingredient": "garlic", "quantity": 2, "unit": "piece", "note": "grated"},
    {"ingredient": "lemon_juice", "quantity": 15, "unit": "ml"},
    {"ingredient": "salt", "quantity": 0.5, "unit": "tsp"},
    {"ingredient": "black_pepper", "quantity": 0.5, "unit": "tsp"},
  ],
  steps: [
    {"text": "Heat the oven to 210 °C. Toss the broccoli and carrots with half the olive oil and a pinch of the salt and roast 8 minutes.", "minutes": 8},
    {"text": "Rub the salmon with the garlic, lemon juice, the rest of the olive oil, the rest of the salt and the black pepper."},
    {"text": "Add the salmon to the tray and roast 10 minutes more, until it flakes easily.", "minutes": 10},
  ],
  tips: ["Salmon is cooked when the centre is just opaque (63 °C)."],
  substitutions: [
    {"ingredient": "salmon", "with": "Surmai (seer fish)", "note": "A local alternative."},
  ],
  review: DRAFT,
});
