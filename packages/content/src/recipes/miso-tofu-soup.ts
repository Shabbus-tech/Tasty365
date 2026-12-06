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
    {"text": "Bring the water to a simmer in a pot. Add the mushrooms and bok choy and simmer 5 minutes.", "minutes": 5},
    {"text": "Add the tofu and heat through for 2 minutes.", "minutes": 2},
    {"text": "Turn off the heat. Dissolve the miso paste in a ladle of the broth, then stir it in — don't boil miso. Top with the spring onion."},
  ],
  tips: ["Some miso contains barley (gluten) — check the label if needed.", "For deeper flavour use low-salt vegetable stock instead of water, and reduce the salt."],
  substitutions: [],
  review: DRAFT,
});
