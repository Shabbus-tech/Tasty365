import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "ven-pongal",
  emoji: "🍚",
  title: "Ven Pongal",
  hindiTitle: "वेन पोंगल",
  description: "Soft rice and moong dal cooked together and tempered with ghee, black pepper, cumin, ginger and cashews. A comforting Tamil breakfast.",
  cuisine: "tamil",
  dishType: "rice",
  mealTypes: ["breakfast", "lunch"],
  servings: 4,
  prepMinutes: 5,
  cookMinutes: 25,
  difficulty: "easy",
  costBand: "low",
  lifestyle: ["one_pot", "family"],
  ingredients: [
    {"ingredient": "rice", "quantity": 120, "unit": "g", "note": "rinsed"},
    {"ingredient": "moong_dal", "quantity": 60, "unit": "g", "note": "dry-roasted lightly"},
    {"ingredient": "water", "quantity": 900, "unit": "ml"},
    {"ingredient": "salt", "quantity": 1, "unit": "tsp"},
    {"ingredient": "ghee", "quantity": 1.5, "unit": "tbsp"},
    {"ingredient": "black_pepper", "quantity": 1, "unit": "tsp", "note": "coarsely crushed"},
    {"ingredient": "cumin_seeds", "quantity": 1, "unit": "tsp"},
    {"ingredient": "ginger", "quantity": 1, "unit": "tsp", "note": "grated"},
    {"ingredient": "cashews", "quantity": 15, "unit": "g"},
  ],
  steps: [
    {"text": "Pressure-cook the rice and moong dal with the water for 4–5 whistles until very soft. Mash lightly and add salt.", "minutes": 18},
    {"text": "Heat the ghee, fry the cashews until golden, then add the pepper, cumin and ginger for a few seconds.", "minutes": 2},
    {"text": "Pour the tempering over the pongal and mix. Add hot water if it's too thick: it should be soft and spoonable.", "minutes": 1},
  ],
  tips: ["Serve with coconut chutney or sambar."],
  substitutions: [
    {"ingredient": "ghee", "with": "Oil", "note": "Makes it vegan."},
  ],
  review: DRAFT,
});
