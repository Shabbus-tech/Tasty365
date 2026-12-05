import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "ghee-rice",
  emoji: "✨",
  title: "Kerala Ghee Rice",
  hindiTitle: "घी चावल",
  description: "Rice cooked with ghee, golden onions, cashews and whole spices. Mildly fragrant and traditionally served with a curry.",
  cuisine: "kerala",
  dishType: "rice",
  mealTypes: ["lunch", "dinner"],
  servings: 4,
  prepMinutes: 10,
  cookMinutes: 25,
  difficulty: "easy",
  costBand: "medium",
  lifestyle: ["one_pot", "family"],
  ingredients: [
    {"ingredient": "rice", "quantity": 200, "unit": "g", "note": "rinsed and soaked 20 minutes"},
    {"ingredient": "ghee", "quantity": 1.5, "unit": "tbsp"},
    {"ingredient": "cashews", "quantity": 20, "unit": "g"},
    {"ingredient": "onion", "quantity": 1, "unit": "piece", "note": "thinly sliced"},
    {"ingredient": "bay_leaf", "quantity": 1, "unit": "piece"},
    {"ingredient": "cinnamon", "quantity": 0.25, "unit": "tsp"},
    {"ingredient": "cardamom", "quantity": 0.25, "unit": "tsp"},
    {"ingredient": "salt", "quantity": 1, "unit": "tsp"},
    {"ingredient": "water", "quantity": 420, "unit": "ml"},
  ],
  steps: [
    {"text": "Heat the ghee, fry the cashews until golden and lift out. Fry the onion until deep golden and lift out half for garnish.", "minutes": 8},
    {"text": "Add the bay leaf, cinnamon and cardamom, then the drained rice, and stir gently for a minute.", "minutes": 2},
    {"text": "Add the water and salt, bring to a boil, then cover and cook on the lowest heat until done.", "minutes": 15},
    {"text": "Rest 5 minutes and fluff. Top with the cashews and fried onion."},
  ],
  tips: [],
  substitutions: [
  ],
  review: DRAFT,
});
