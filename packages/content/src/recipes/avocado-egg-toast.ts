import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "avocado-egg-toast",
  emoji: "🥑",
  title: "Avocado & Egg Toast",
  description: "Whole-wheat toast with lime-smashed avocado and a boiled egg, finished with chilli flakes. Ready in ten minutes.",
  cuisine: "continental",
  dishType: "breakfast",
  mealTypes: ["breakfast"],
  servings: 1,
  prepMinutes: 5,
  cookMinutes: 9,
  difficulty: "easy",
  costBand: "medium",
  lifestyle: ["beginner_friendly"],
  ingredients: [
    {"ingredient": "wholewheat_bread", "quantity": 2, "unit": "piece"},
    {"ingredient": "avocado", "quantity": 0.5, "unit": "piece"},
    {"ingredient": "lime_juice", "quantity": 5, "unit": "ml"},
    {"ingredient": "egg", "quantity": 1, "unit": "piece"},
    {"ingredient": "salt", "quantity": 1, "unit": "pinch"},
    {"ingredient": "black_pepper", "quantity": 1, "unit": "pinch"},
    {"ingredient": "red_chili_flakes", "quantity": 1, "unit": "pinch", "optional": true},
  ],
  steps: [
    {"text": "Boil the egg for 9 minutes, cool in cold water, peel and slice.", "minutes": 9},
    {"text": "Toast the bread. Mash the avocado with lime juice, salt and pepper."},
    {"text": "Spread the avocado on the toast, top with egg slices and chilli flakes."},
  ],
  tips: [],
  substitutions: [
    {"ingredient": "egg", "with": "Crumbled paneer or sprouts", "note": "Vegetarian without egg."},
  ],
  review: DRAFT,
});
