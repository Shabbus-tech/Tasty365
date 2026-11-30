import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "whole-wheat-roti",
  emoji: "🫓",
  title: "Whole-Wheat Roti",
  hindiTitle: "रोटी",
  description: "Soft everyday phulka made from atta and water. The basic Indian flatbread — no oil in the dough.",
  cuisine: "north_indian",
  dishType: "side",
  mealTypes: ["lunch", "dinner"],
  servings: 4,
  prepMinutes: 15,
  cookMinutes: 15,
  difficulty: "medium",
  costBand: "low",
  lifestyle: ["family", "tiffin"],
  ingredients: [
    {"ingredient": "wheat_flour", "quantity": 2, "unit": "cup", "note": "plus a little for dusting"},
    {"ingredient": "water", "quantity": 170, "unit": "ml", "note": "about, lukewarm"},
    {"ingredient": "salt", "quantity": 0.25, "unit": "tsp"},
  ],
  steps: [
    {"text": "Mix the flour and salt and add water gradually to make a soft dough. Knead 5 minutes, cover and rest 20 minutes.", "minutes": 5},
    {"text": "Divide into 8 balls. Roll each into a thin 15 cm circle, dusting lightly."},
    {"text": "Cook on a hot tawa until small bubbles form, flip, cook 30 seconds, then puff directly over a flame or press with a cloth.", "minutes": 10},
  ],
  tips: ["Makes 8 rotis (2 per serving). Brush with ghee if you like — that makes them vegetarian rather than vegan."],
  substitutions: [],
  review: DRAFT,
});
