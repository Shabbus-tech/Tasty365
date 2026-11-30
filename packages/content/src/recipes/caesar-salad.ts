import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "caesar-salad",
  emoji: "🥬",
  title: "Lighter Caesar Salad",
  description: "Crisp romaine, whole-wheat croutons and parmesan with a creamy hung-curd Caesar dressing — all the flavour, lighter and egg-free.",
  cuisine: "italian",
  dishType: 'salad',
  mealTypes: ["lunch", "dinner"],
  servings: 2,
  prepMinutes: 15,
  cookMinutes: 10,
  difficulty: "easy",
  costBand: "medium",
  lifestyle: [],
  ingredients: [
    {ingredient:  "romaine_lettuce", quantity:  4, unit:  "cup", note:  "torn"},
    {ingredient:  "wholewheat_bread", quantity:  2, unit:  "piece", note:  "cubed"},
    {ingredient:  "olive_oil", quantity:  1, unit:  "tbsp"},
    {ingredient:  "parmesan", quantity:  3, unit:  "tbsp"},
    {ingredient:  "hung_curd", quantity:  4, unit:  "tbsp"},
    {ingredient:  "lemon_juice", quantity:  15, unit:  "ml"},
    {ingredient:  "garlic", quantity:  1, unit:  "piece", note:  "grated"},
    {ingredient:  "mustard_paste", quantity:  1, unit:  "tsp"},
    {ingredient:  "black_pepper", quantity:  0.5, unit:  "tsp"},
    {ingredient:  "salt", quantity:  0.25, unit:  "tsp"},
  ],
  steps: [
    { text: "Toss the bread cubes with 1 tsp of the oil and bake or pan-toast until crisp, about 8 minutes." },
    { text: "Whisk the hung curd, remaining oil, lemon juice, garlic, mustard, pepper, salt and half the parmesan." },
    { text: "Toss the lettuce with the dressing, then top with croutons and the remaining parmesan." },
  ],
  tips: ["Classic Caesar uses anchovies and raw egg; this version is vegetarian.", "Traditional parmesan is made with animal rennet — choose a vegetarian hard cheese if that matters to you."],
  substitutions: [
  ],
  review: DRAFT,
});
