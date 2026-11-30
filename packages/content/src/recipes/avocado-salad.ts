import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "avocado-salad",
  emoji: "🥑",
  title: "Avocado Salad",
  description: "Creamy avocado with cucumber, tomato, sweet corn, onion and coriander in a zesty lime dressing.",
  cuisine: "continental",
  dishType: 'salad',
  mealTypes: ["lunch", "snack"],
  servings: 2,
  prepMinutes: 10,
  cookMinutes: 0,
  difficulty: "easy",
  costBand: "high",
  lifestyle: ["beginner_friendly"],
  ingredients: [
    {ingredient:  "avocado", quantity:  1, unit:  "piece", note:  "cubed"},
    {ingredient:  "cucumber", quantity:  0.5, unit:  "piece", note:  "diced"},
    {ingredient:  "tomato", quantity:  1, unit:  "piece", note:  "diced"},
    {ingredient:  "sweet_corn", quantity:  0.5, unit:  "cup"},
    {ingredient:  "onion", quantity:  0.25, unit:  "piece", note:  "finely chopped"},
    {ingredient:  "green_chili", quantity:  1, unit:  "piece", note:  "finely chopped"},
    {ingredient:  "coriander_leaves", quantity:  2, unit:  "tbsp"},
    {ingredient:  "lime_juice", quantity:  15, unit:  "ml"},
    {ingredient:  "olive_oil", quantity:  1, unit:  "tsp"},
    {ingredient:  "salt", quantity:  0.25, unit:  "tsp"},
    {ingredient:  "black_pepper", quantity:  0.25, unit:  "tsp"},
  ],
  steps: [
    { text: "Gently combine the avocado, cucumber, tomato, corn, onion and chilli." },
    { text: "Add the lime juice, olive oil, salt, pepper and coriander and fold together. Serve straight away." },
  ],
  tips: ["Lime juice stops the avocado from browning."],
  substitutions: [
  ],
  review: DRAFT,
});
