import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "dry-fruit-oats-porridge",
  emoji: "🥣",
  title: "Dry Fruit Oats Porridge",
  hindiTitle: "ड्राई फ्रूट ओट्स",
  description: "Creamy oats cooked in milk with chopped dates, almonds, walnuts and banana, scented with cardamom. Warm and filling.",
  cuisine: "other",
  dishType: "breakfast",
  mealTypes: ["breakfast"],
  servings: 2,
  prepMinutes: 5,
  cookMinutes: 10,
  difficulty: "easy",
  costBand: "medium",
  lifestyle: ["beginner_friendly", "one_pot"],
  ingredients: [
    {"ingredient": "oats", "quantity": 90, "unit": "g"},
    {"ingredient": "milk", "quantity": 450, "unit": "ml"},
    {"ingredient": "dates", "quantity": 4, "unit": "piece", "note": "chopped"},
    {"ingredient": "almonds", "quantity": 20, "unit": "g", "note": "chopped"},
    {"ingredient": "walnuts", "quantity": 15, "unit": "g", "note": "chopped"},
    {"ingredient": "banana", "quantity": 1, "unit": "piece", "note": "sliced"},
    {"ingredient": "cardamom", "quantity": 0.25, "unit": "tsp", "note": "powdered"},
    {"ingredient": "chia_seeds", "quantity": 1, "unit": "tbsp", "optional": true},
  ],
  steps: [
    {"text": "Simmer the oats in the milk, stirring, until creamy.", "minutes": 6},
    {"text": "Stir in the dates and cardamom and cook 1 minute more.", "minutes": 1},
    {"text": "Top with banana, almonds, walnuts and chia seeds.", "minutes": 1},
  ],
  tips: ["The dates sweeten it, so no sugar is needed."],
  substitutions: [
    {"ingredient": "milk", "with": "Plant milk", "note": "Makes it vegan."},
  ],
  review: DRAFT,
});
