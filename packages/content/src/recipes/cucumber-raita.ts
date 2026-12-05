import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "cucumber-raita",
  emoji: "🥒",
  title: "Cucumber Raita",
  hindiTitle: "खीरा रायता",
  description: "Cool whisked curd with grated cucumber, roasted cumin and mint. The everyday side for pulao, biryani and parathas.",
  cuisine: "north_indian",
  dishType: "side",
  mealTypes: ["lunch", "dinner"],
  servings: 4,
  prepMinutes: 10,
  cookMinutes: 0,
  difficulty: "easy",
  costBand: "low",
  lifestyle: ["beginner_friendly"],
  ingredients: [
    {"ingredient": "curd", "quantity": 300, "unit": "g"},
    {"ingredient": "cucumber", "quantity": 1, "unit": "piece", "note": "grated and lightly squeezed"},
    {"ingredient": "cumin_seeds", "quantity": 0.5, "unit": "tsp", "note": "roasted and crushed"},
    {"ingredient": "salt", "quantity": 0.5, "unit": "tsp"},
    {"ingredient": "mint_leaves", "quantity": 1, "unit": "tbsp", "note": "chopped"},
    {"ingredient": "red_chili_powder", "quantity": 1, "unit": "pinch", "optional": true},
  ],
  steps: [
    {"text": "Whisk the curd until smooth.", "minutes": 2},
    {"text": "Stir in the cucumber, cumin, salt and mint. Sprinkle with chilli powder and chill until serving.", "minutes": 3},
  ],
  tips: [],
  substitutions: [
    {"ingredient": "curd", "with": "Plant-based yoghurt", "note": "Makes it vegan."},
  ],
  review: DRAFT,
});
