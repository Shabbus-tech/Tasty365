import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "peanut-butter-banana-shake",
  emoji: "🥤",
  title: "Peanut Butter Banana Oat Shake",
  hindiTitle: "पीनट बटर बनाना शेक",
  description: "Thick shake of banana, oats, peanut butter and milk, sweetened only with dates. A filling glass for breakfast or after a workout.",
  cuisine: "other",
  dishType: "smoothie",
  mealTypes: ["breakfast", "snack"],
  servings: 1,
  prepMinutes: 5,
  cookMinutes: 0,
  difficulty: "easy",
  costBand: "low",
  lifestyle: ["beginner_friendly"],
  ingredients: [
    {"ingredient": "banana", "quantity": 1, "unit": "piece", "note": "frozen in chunks"},
    {"ingredient": "oats", "quantity": 30, "unit": "g"},
    {"ingredient": "peanut_butter", "quantity": 1.5, "unit": "tbsp"},
    {"ingredient": "dates", "quantity": 2, "unit": "piece", "note": "pitted"},
    {"ingredient": "milk", "quantity": 250, "unit": "ml", "note": "chilled"},
    {"ingredient": "cinnamon", "quantity": 0.25, "unit": "tsp", "optional": true},
  ],
  steps: [
    {"text": "Soak the rolled oats in 3 tbsp of the milk for 5 minutes so they blend smooth.", "minutes": 5},
    {"text": "Add the banana, peanut butter, dates, the rest of the milk and the cinnamon if using. Blend 1–2 minutes until thick and creamy, adding a splash more milk if too thick.", "minutes": 2},
  ],
  tips: ["Frozen banana makes it thick and cold without ice."],
  substitutions: [
    {"ingredient": "milk", "with": "Soy milk", "note": "Makes it vegan."},
  ],
  review: DRAFT,
});
