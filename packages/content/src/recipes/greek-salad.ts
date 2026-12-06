import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "greek-salad",
  emoji: "🫒",
  title: "Greek Salad",
  description: "Tomatoes, cucumber, onion, green pepper and olives with a slab of feta, olive oil and oregano. The Mediterranean classic.",
  cuisine: "greek",
  dishType: 'salad',
  mealTypes: ["lunch", "dinner"],
  servings: 2,
  prepMinutes: 15,
  cookMinutes: 0,
  difficulty: "easy",
  costBand: "medium",
  lifestyle: ["beginner_friendly"],
  ingredients: [
    {ingredient:  "tomato", quantity:  2, unit:  "piece", note:  "in wedges"},
    {ingredient:  "cucumber", quantity:  1, unit:  "piece", note:  "in thick slices"},
    {ingredient:  "onion", quantity:  0.5, unit:  "piece", note:  "thinly sliced"},
    {ingredient:  "capsicum", quantity:  0.5, unit:  "piece", note:  "sliced"},
    {ingredient:  "black_olives", quantity:  3, unit:  "tbsp"},
    {ingredient:  "feta", quantity:  80, unit:  "g", note:  "in a block or cubed"},
    {ingredient:  "olive_oil", quantity:  1.5, unit:  "tbsp"},
    {ingredient:  "vinegar", quantity:  10, unit:  "ml"},
    {ingredient:  "oregano", quantity:  0.5, unit:  "tsp"},
    {ingredient:  "salt", quantity:  0.25, unit:  "tsp"},
    {ingredient:  "black_pepper", quantity:  0.25, unit:  "tsp"},
  ],
  steps: [
    {"text": "Arrange the tomatoes, cucumber, onion and capsicum in a bowl and scatter the black olives over."},
    {"text": "Top with the feta cheese."},
    {"text": "Drizzle with the olive oil and vinegar and sprinkle with the oregano, salt and black pepper."},
  ],
  tips: ["A traditional Greek salad has no lettuce."],
  substitutions: [
  ],
  review: DRAFT,
});
