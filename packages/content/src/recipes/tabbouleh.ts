import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "tabbouleh",
  emoji: "🌿",
  title: "Tabbouleh",
  description: "A Lebanese herb salad of finely chopped parsley and mint with bulgur, tomato, spring onion, lemon and olive oil.",
  cuisine: "middle_eastern",
  dishType: 'salad',
  mealTypes: ["lunch", "dinner", "snack"],
  servings: 3,
  prepMinutes: 20,
  cookMinutes: 0,
  difficulty: "easy",
  costBand: "low",
  lifestyle: ["meal_prep"],
  ingredients: [
    {ingredient:  "bulgur", quantity:  50, unit:  "g"},
    {ingredient:  "water", quantity:  100, unit:  "ml", note:  "boiling"},
    {ingredient:  "parsley", quantity:  2, unit:  "cup", note:  "very finely chopped"},
    {ingredient:  "mint_leaves", quantity:  4, unit:  "tbsp", note:  "finely chopped"},
    {ingredient:  "tomato", quantity:  2, unit:  "piece", note:  "finely diced"},
    {ingredient:  "spring_onion", quantity:  2, unit:  "piece", note:  "finely sliced"},
    {ingredient:  "lemon_juice", quantity:  45, unit:  "ml"},
    {ingredient:  "olive_oil", quantity:  2, unit:  "tbsp"},
    {ingredient:  "salt", quantity:  0.5, unit:  "tsp"},
    {ingredient:  "black_pepper", quantity:  0.25, unit:  "tsp"},
  ],
  steps: [
    { text: "Pour the boiling water over the bulgur, cover and leave 15 minutes. Fluff and cool." },
    { text: "Mix the bulgur with the parsley, mint, tomato and spring onion." },
    { text: "Dress with lemon juice, olive oil, salt and pepper and toss well." },
  ],
  tips: ["Authentic tabbouleh is mostly parsley — the bulgur is just a sprinkle."],
  substitutions: [
    {ingredient:  "bulgur", with:  "Quinoa", note:  "Makes it gluten-free."},
  ],
  review: DRAFT,
});
