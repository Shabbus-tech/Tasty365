import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "waldorf-salad",
  emoji: "🍎",
  title: "Waldorf Salad",
  description: "Crisp apple, celery, grapes and walnuts on lettuce in a light honey-lemon hung-curd dressing.",
  cuisine: "american",
  dishType: 'salad',
  mealTypes: ["lunch", "snack"],
  servings: 2,
  prepMinutes: 15,
  cookMinutes: 0,
  difficulty: "easy",
  costBand: "medium",
  lifestyle: [],
  ingredients: [
    {ingredient:  "apple", quantity:  2, unit:  "piece", note:  "diced"},
    {ingredient:  "celery", quantity:  2, unit:  "piece", note:  "sliced"},
    {ingredient:  "grapes", quantity:  1, unit:  "cup", note:  "halved"},
    {ingredient:  "walnuts", quantity:  4, unit:  "tbsp", note:  "toasted"},
    {ingredient:  "romaine_lettuce", quantity:  2, unit:  "cup", note:  "torn"},
    {ingredient:  "hung_curd", quantity:  5, unit:  "tbsp"},
    {ingredient:  "lemon_juice", quantity:  15, unit:  "ml"},
    {ingredient:  "honey", quantity:  1, unit:  "tsp"},
    {ingredient:  "salt", quantity:  0.25, unit:  "tsp"},
    {ingredient:  "black_pepper", quantity:  0.25, unit:  "tsp"},
  ],
  steps: [
    { text: "Toss the diced apple with the lemon juice so it doesn’t brown." },
    { text: "Whisk the hung curd with honey, salt and pepper." },
    { text: "Fold in the apple, celery, grapes and most of the walnuts. Serve on lettuce, topped with the remaining walnuts." },
  ],
  tips: ["Classic Waldorf uses mayonnaise; hung curd keeps it lighter."],
  substitutions: [
  ],
  review: DRAFT,
});
