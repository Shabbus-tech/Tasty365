import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "fruit-salad",
  emoji: "🍓",
  title: "Fresh Fruit Salad",
  hindiTitle: "फ्रूट सलाद",
  description: "Apple, banana, papaya, orange, grapes and pomegranate with a squeeze of lime and a drizzle of honey. Sweet, juicy and quick.",
  cuisine: "continental",
  dishType: 'salad',
  mealTypes: ["breakfast", "snack"],
  servings: 3,
  prepMinutes: 15,
  cookMinutes: 0,
  difficulty: "easy",
  costBand: "medium",
  lifestyle: ["beginner_friendly", "family"],
  ingredients: [
    {ingredient:  "apple", quantity:  1, unit:  "piece", note:  "cubed"},
    {ingredient:  "banana", quantity:  1, unit:  "piece", note:  "sliced"},
    {ingredient:  "papaya", quantity:  1, unit:  "cup", note:  "cubed"},
    {ingredient:  "orange", quantity:  1, unit:  "piece", note:  "segmented"},
    {ingredient:  "grapes", quantity:  1, unit:  "cup", note:  "halved"},
    {ingredient:  "pomegranate", quantity:  0.5, unit:  "cup"},
    {ingredient:  "lime_juice", quantity:  15, unit:  "ml"},
    {ingredient:  "honey", quantity:  1, unit:  "tsp", optional:  true},
    {ingredient:  "mint_leaves", quantity:  1, unit:  "tbsp", note:  "to garnish", optional:  true},
  ],
  steps: [
    { text: "Toss the apple and banana with the lime juice straight away so they don’t brown." },
    { text: "Add the papaya, orange, grapes and pomegranate and mix gently." },
    { text: "Drizzle with honey if you like and garnish with mint. Serve chilled." },
  ],
  tips: ["Use whatever fruit is in season."],
  substitutions: [
    {ingredient:  "honey", with:  "A pinch of chaat masala", note:  "Savoury, tangy and honey-free."},
  ],
  review: DRAFT,
});
