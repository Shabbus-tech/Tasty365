import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "keto-salad",
  emoji: "🥚",
  title: "Keto Egg & Avocado Salad",
  description: "Boiled eggs, avocado, cucumber and feta on romaine with a mustard vinaigrette. Low in carbohydrates and high in healthy fats.",
  cuisine: "continental",
  dishType: 'salad',
  mealTypes: ["lunch", "dinner"],
  servings: 2,
  prepMinutes: 10,
  cookMinutes: 10,
  difficulty: "easy",
  costBand: "high",
  lifestyle: [],
  ingredients: [
    {ingredient:  "egg", quantity:  4, unit:  "piece", note:  "hard-boiled"},
    {ingredient:  "avocado", quantity:  1, unit:  "piece", note:  "sliced"},
    {ingredient:  "romaine_lettuce", quantity:  3, unit:  "cup", note:  "torn"},
    {ingredient:  "cucumber", quantity:  0.5, unit:  "piece", note:  "sliced"},
    {ingredient:  "feta", quantity:  40, unit:  "g", note:  "crumbled"},
    {ingredient:  "olive_oil", quantity:  1.5, unit:  "tbsp"},
    {ingredient:  "lemon_juice", quantity:  10, unit:  "ml"},
    {ingredient:  "mustard_paste", quantity:  1, unit:  "tsp"},
    {ingredient:  "salt", quantity:  0.25, unit:  "tsp"},
    {ingredient:  "black_pepper", quantity:  0.25, unit:  "tsp"},
  ],
  steps: [
    { text: "Boil the eggs for 10 minutes, cool in cold water, peel and quarter." },
    { text: "Whisk the olive oil, lemon juice, mustard, salt and pepper." },
    { text: "Arrange the lettuce, cucumber, avocado and eggs, sprinkle with feta and drizzle with dressing." },
  ],
  tips: ["Under 10 g of net carbs per serving."],
  substitutions: [
  ],
  review: DRAFT,
});
