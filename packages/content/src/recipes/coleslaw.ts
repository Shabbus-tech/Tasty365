import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "coleslaw",
  emoji: "🥕",
  title: "Creamy Coleslaw",
  description: "Shredded cabbage and carrot in a tangy, lightly sweet hung-curd dressing. Great on its own or in sandwiches.",
  cuisine: "american",
  dishType: 'salad',
  mealTypes: ["lunch", "snack"],
  servings: 3,
  prepMinutes: 15,
  cookMinutes: 0,
  difficulty: "easy",
  costBand: "low",
  lifestyle: ["meal_prep", "family"],
  ingredients: [
    {ingredient:  "green_cabbage", quantity:  2, unit:  "cup", note:  "finely shredded"},
    {ingredient:  "red_cabbage", quantity:  1, unit:  "cup", note:  "finely shredded"},
    {ingredient:  "carrot", quantity:  1, unit:  "piece", note:  "grated"},
    {ingredient:  "spring_onion", quantity:  1, unit:  "piece", note:  "sliced"},
    {ingredient:  "hung_curd", quantity:  5, unit:  "tbsp"},
    {ingredient:  "mustard_paste", quantity:  1, unit:  "tsp"},
    {ingredient:  "vinegar", quantity:  10, unit:  "ml"},
    {ingredient:  "honey", quantity:  1, unit:  "tsp"},
    {ingredient:  "salt", quantity:  0.5, unit:  "tsp"},
    {ingredient:  "black_pepper", quantity:  0.25, unit:  "tsp"},
  ],
  steps: [
    {"text": "Put the cabbage, red cabbage, carrot and spring onion in a large bowl."},
    {"text": "Whisk the hung curd, mustard, vinegar, honey, salt and black pepper until smooth."},
    {"text": "Toss the dressing with the vegetables and chill for 15 minutes before serving.", "minutes": 15},
  ],
  tips: ["Salt draws water out of cabbage — dress close to serving time."],
  substitutions: [
  ],
  review: DRAFT,
});
