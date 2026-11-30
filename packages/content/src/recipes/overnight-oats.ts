import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "overnight-oats",
  emoji: "🥣",
  title: "Banana Chia Overnight Oats",
  description: "No-cook oats soaked overnight in milk and curd with chia, banana and a little honey. Make it at night, eat it cold in the morning.",
  cuisine: "continental",
  dishType: "breakfast",
  mealTypes: ["breakfast"],
  servings: 2,
  prepMinutes: 10,
  cookMinutes: 0,
  difficulty: "easy",
  costBand: "low",
  lifestyle: ["meal_prep", "beginner_friendly"],
  ingredients: [
    {"ingredient": "oats", "quantity": 80, "unit": "g", "note": "rolled oats"},
    {"ingredient": "milk", "quantity": 200, "unit": "ml"},
    {"ingredient": "curd", "quantity": 100, "unit": "g"},
    {"ingredient": "chia_seeds", "quantity": 1, "unit": "tbsp"},
    {"ingredient": "banana", "quantity": 1, "unit": "piece", "note": "sliced"},
    {"ingredient": "honey", "quantity": 2, "unit": "tsp"},
    {"ingredient": "walnuts", "quantity": 10, "unit": "g", "note": "chopped", "optional": true},
  ],
  steps: [
    {"text": "Stir the oats, milk, curd and chia seeds together in a bowl or two jars."},
    {"text": "Cover and refrigerate for at least 6 hours or overnight."},
    {"text": "In the morning, stir, top with banana, a drizzle of honey and walnuts if using."},
  ],
  tips: ["Keeps 2 days in the fridge. Add fruit just before eating."],
  substitutions: [
    {"ingredient": "honey", "with": "Mashed dates or jaggery", "note": "Makes it suitable for vegans if you also use plant milk and plant yoghurt."},
  ],
  review: DRAFT,
});
