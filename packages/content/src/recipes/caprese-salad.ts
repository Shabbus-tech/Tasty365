import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "caprese-salad",
  emoji: "🍅",
  title: "Caprese Salad",
  description: "Ripe tomatoes, fresh mozzarella and basil with good olive oil — the simplest Italian salad, at its best in tomato season.",
  cuisine: "italian",
  dishType: 'salad',
  mealTypes: ["lunch", "snack"],
  servings: 2,
  prepMinutes: 10,
  cookMinutes: 0,
  difficulty: "easy",
  costBand: "medium",
  lifestyle: ["beginner_friendly"],
  ingredients: [
    {ingredient:  "tomato", quantity:  3, unit:  "piece", note:  "sliced"},
    {ingredient:  "mozzarella", quantity:  125, unit:  "g", note:  "sliced"},
    {ingredient:  "basil", quantity:  0.5, unit:  "cup", note:  "leaves"},
    {ingredient:  "olive_oil", quantity:  1, unit:  "tbsp"},
    {ingredient:  "balsamic_vinegar", quantity:  10, unit:  "ml", optional:  true},
    {ingredient:  "salt", quantity:  0.25, unit:  "tsp"},
    {ingredient:  "black_pepper", quantity:  0.25, unit:  "tsp"},
  ],
  steps: [
    { text: "Alternate slices of tomato and mozzarella on a plate, tucking basil leaves between them." },
    { text: "Drizzle with olive oil (and balsamic if you like), season with salt and pepper and serve." },
  ],
  tips: ["Use the ripest tomatoes you can find."],
  substitutions: [
    {ingredient:  "mozzarella", with:  "Fresh paneer slices", note:  "An Indian twist."},
  ],
  review: DRAFT,
});
