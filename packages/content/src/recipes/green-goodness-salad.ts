import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "green-goodness-salad",
  emoji: "🥒",
  title: "Green Goodness Salad",
  description: "A crunchy, colourful bowl of romaine, cucumber, carrot, beetroot and red cabbage with mint and a light lemon dressing.",
  cuisine: "continental",
  dishType: 'salad',
  mealTypes: ["lunch", "dinner", "snack"],
  servings: 2,
  prepMinutes: 15,
  cookMinutes: 0,
  difficulty: "easy",
  costBand: "low",
  lifestyle: ["beginner_friendly"],
  ingredients: [
    {ingredient:  "romaine_lettuce", quantity:  2, unit:  "cup", note:  "torn"},
    {ingredient:  "cucumber", quantity:  1, unit:  "piece", note:  "sliced"},
    {ingredient:  "carrot", quantity:  1, unit:  "piece", note:  "grated"},
    {ingredient:  "beetroot", quantity:  0.5, unit:  "piece", note:  "grated"},
    {ingredient:  "red_cabbage", quantity:  1, unit:  "cup", note:  "shredded"},
    {ingredient:  "mint_leaves", quantity:  2, unit:  "tbsp", note:  "chopped"},
    {ingredient:  "lemon_juice", quantity:  20, unit:  "ml"},
    {ingredient:  "olive_oil", quantity:  2, unit:  "tsp"},
    {ingredient:  "salt", quantity:  0.25, unit:  "tsp"},
    {ingredient:  "black_pepper", quantity:  0.25, unit:  "tsp"},
  ],
  steps: [
    { text: "Combine the lettuce, cucumber, carrot, beetroot and cabbage in a large bowl." },
    { text: "Whisk the lemon juice, olive oil, salt and pepper." },
    { text: "Toss with the dressing and mint just before serving." },
  ],
  tips: ["Add the beetroot last so it doesn’t colour everything pink."],
  substitutions: [
  ],
  review: DRAFT,
});
