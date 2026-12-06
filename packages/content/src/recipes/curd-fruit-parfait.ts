import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "curd-fruit-parfait",
  emoji: "🍨",
  title: "Curd & Fruit Parfait",
  description: "Layers of thick hung curd, fresh apple and pomegranate, toasted oats and walnuts, lightly sweetened with honey.",
  cuisine: "indian_fusion",
  dishType: "breakfast",
  mealTypes: ["breakfast", "snack"],
  servings: 2,
  prepMinutes: 10,
  cookMinutes: 3,
  difficulty: "easy",
  costBand: "medium",
  lifestyle: ["beginner_friendly"],
  ingredients: [
    {"ingredient": "hung_curd", "quantity": 250, "unit": "g"},
    {"ingredient": "oats", "quantity": 30, "unit": "g"},
    {"ingredient": "apple", "quantity": 1, "unit": "piece", "note": "diced"},
    {"ingredient": "pomegranate", "quantity": 60, "unit": "g"},
    {"ingredient": "walnuts", "quantity": 15, "unit": "g", "note": "chopped"},
    {"ingredient": "honey", "quantity": 2, "unit": "tsp"},
  ],
  steps: [
    {"text": "Toast the rolled oats in a dry pan on medium-low heat for 3 minutes, stirring, until fragrant and lightly golden. Cool.", "minutes": 3},
    {"text": "In two glasses, layer the hung curd, apple, pomegranate seeds, toasted oats and walnuts."},
    {"text": "Drizzle the honey on top and serve straight away so the oats stay crisp."},
  ],
  tips: ["Make hung curd by draining plain curd in a muslin cloth in the fridge for 3–4 hours."],
  substitutions: [],
  review: DRAFT,
});
