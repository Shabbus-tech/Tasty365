import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "russian-salad",
  emoji: "🥔",
  title: "Russian Salad",
  description: "Diced potato, carrot, peas and apple in a creamy, tangy hung-curd dressing. A lighter take on the party favourite.",
  cuisine: "continental",
  dishType: 'salad',
  mealTypes: ["lunch", "snack"],
  servings: 3,
  prepMinutes: 15,
  cookMinutes: 15,
  difficulty: "easy",
  costBand: "low",
  lifestyle: ["family"],
  ingredients: [
    {ingredient:  "potato", quantity:  1, unit:  "piece", note:  "diced"},
    {ingredient:  "carrot", quantity:  1, unit:  "piece", note:  "diced"},
    {ingredient:  "green_peas", quantity:  75, unit:  "g"},
    {ingredient:  "apple", quantity:  0.5, unit:  "piece", note:  "diced"},
    {ingredient:  "hung_curd", quantity:  6, unit:  "tbsp"},
    {ingredient:  "mustard_paste", quantity:  0.5, unit:  "tsp"},
    {ingredient:  "sugar", quantity:  0.5, unit:  "tsp"},
    {ingredient:  "salt", quantity:  0.5, unit:  "tsp"},
    {ingredient:  "black_pepper", quantity:  0.25, unit:  "tsp"},
  ],
  steps: [
    { text: "Boil the potato, carrot and peas until just tender, about 8–10 minutes. Drain and cool completely." },
    { text: "Whisk the hung curd with the mustard, sugar, salt and pepper." },
    { text: "Fold in the cooled vegetables and apple. Chill for 30 minutes before serving." },
  ],
  tips: ["Cool the vegetables fully so the dressing stays thick."],
  substitutions: [
    {ingredient:  "hung_curd", with:  "Eggless mayonnaise", note:  "Richer, closer to the classic."},
  ],
  review: DRAFT,
});
