import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "aloo-methi",
  emoji: "🥔",
  title: "Aloo Methi",
  hindiTitle: "आलू मेथी",
  description: "Potatoes stir-fried with fresh fenugreek leaves, garlic and cumin. Gently bitter, earthy and a winter favourite in North India.",
  cuisine: "north_indian",
  dishType: "side",
  mealTypes: ["lunch", "dinner"],
  servings: 3,
  prepMinutes: 15,
  cookMinutes: 20,
  difficulty: "easy",
  costBand: "low",
  lifestyle: ["tiffin", "family"],
  ingredients: [
    {"ingredient": "potato", "quantity": 3, "unit": "piece", "note": "cubed small"},
    {"ingredient": "methi_leaves", "quantity": 150, "unit": "g", "note": "washed and chopped"},
    {"ingredient": "cooking_oil", "quantity": 1, "unit": "tbsp"},
    {"ingredient": "cumin_seeds", "quantity": 1, "unit": "tsp"},
    {"ingredient": "garlic", "quantity": 4, "unit": "piece", "note": "chopped"},
    {"ingredient": "green_chili", "quantity": 1, "unit": "piece", "note": "chopped"},
    {"ingredient": "turmeric", "quantity": 0.25, "unit": "tsp"},
    {"ingredient": "red_chili_powder", "quantity": 0.5, "unit": "tsp"},
    {"ingredient": "coriander_powder", "quantity": 1, "unit": "tsp"},
    {"ingredient": "salt", "quantity": 0.75, "unit": "tsp"},
  ],
  steps: [
    {"text": "Heat the cooking oil in a wide pan on medium heat. Add the cumin seeds; when they crackle (about 30 seconds), add the garlic and green chilli and stir for 1 minute until the garlic smells fragrant.", "minutes": 2},
    {"text": "Add the potatoes, turmeric and salt and stir to coat. Cover and cook on low heat for 12 minutes, stirring every few minutes, until the potatoes are almost tender when pierced.", "minutes": 12},
    {"text": "Add the methi leaves, red chilli powder and coriander powder. Cook uncovered on medium heat for 5–6 minutes, stirring, until the leaves wilt and the potatoes are soft.", "minutes": 6},
  ],
  tips: ["Rubbing the chopped methi with a pinch of salt and squeezing it reduces the bitterness."],
  substitutions: [
  ],
  review: DRAFT,
});
