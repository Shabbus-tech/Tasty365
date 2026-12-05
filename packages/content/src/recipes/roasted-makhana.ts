import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "roasted-makhana",
  emoji: "⚪",
  title: "Masala Roasted Makhana",
  hindiTitle: "मसाला मखाना",
  description: "Fox nuts slow-roasted in a teaspoon of ghee until crisp, then tossed with pepper, chaat-style spices and salt. A light tea-time crunch.",
  cuisine: "north_indian",
  dishType: "snack",
  mealTypes: ["snack"],
  servings: 3,
  prepMinutes: 2,
  cookMinutes: 10,
  difficulty: "easy",
  costBand: "medium",
  lifestyle: ["beginner_friendly", "meal_prep"],
  ingredients: [
    {"ingredient": "makhana", "quantity": 60, "unit": "g"},
    {"ingredient": "ghee", "quantity": 2, "unit": "tsp"},
    {"ingredient": "turmeric", "quantity": 0.25, "unit": "tsp"},
    {"ingredient": "black_pepper", "quantity": 0.25, "unit": "tsp"},
    {"ingredient": "red_chili_powder", "quantity": 0.25, "unit": "tsp"},
    {"ingredient": "cumin_seeds", "quantity": 0.5, "unit": "tsp", "note": "roasted and powdered"},
    {"ingredient": "salt", "quantity": 0.25, "unit": "tsp"},
  ],
  steps: [
    {"text": "Roast the makhana in a dry pan on low heat, stirring, until one crushes with a crisp snap.", "minutes": 7},
    {"text": "Add the ghee and turmeric and toss for a minute.", "minutes": 1},
    {"text": "Turn off the heat and toss with the pepper, chilli, cumin and salt. Cool before storing in an airtight jar.", "minutes": 1},
  ],
  tips: ["Low heat is the secret: they should be crisp right through, not just browned."],
  substitutions: [
    {"ingredient": "ghee", "with": "Olive or coconut oil", "note": "Makes it vegan."},
  ],
  review: DRAFT,
});
