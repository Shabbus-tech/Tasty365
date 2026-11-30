import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "miso-tofu-soup",
  emoji: "🍜",
  title: "Miso Tofu Soup",
  description: "A light Japanese broth with mushrooms, greens and tofu, with miso stirred in at the end.",
  cuisine: "japanese",
  dishType: "soup",
  mealTypes: ["lunch", "dinner"],
  servings: 2,
  prepMinutes: 10,
  cookMinutes: 10,
  difficulty: "easy",
  costBand: "medium",
  lifestyle: ["one_pot"],
  ingredients: [
    {"ingredient": "water", "quantity": 700, "unit": "ml"},
    {"ingredient": "mushrooms", "quantity": 100, "unit": "g", "note": "sliced"},
    {"ingredient": "bok_choy", "quantity": 1.5, "unit": "cup", "note": "chopped"},
    {"ingredient": "tofu", "quantity": 150, "unit": "g", "note": "cubed"},
    {"ingredient": "miso", "quantity": 2, "unit": "tbsp"},
    {"ingredient": "spring_onion", "quantity": 2, "unit": "piece", "note": "sliced"},
  ],
  steps: [
    {"text": "Simmer the mushrooms and greens in the water.", "minutes": 5},
    {"text": "Add the tofu and heat through.", "minutes": 2},
    {"text": "Turn off the heat. Dissolve the miso in a ladle of broth before stirring it in — do not boil miso. Top with spring onion."},
  ],
  tips: ["Some miso contains barley (gluten) — check the label if needed.", "For deeper flavour use low-salt vegetable stock instead of water, and reduce the salt."],
  substitutions: [],
  review: DRAFT,
});
