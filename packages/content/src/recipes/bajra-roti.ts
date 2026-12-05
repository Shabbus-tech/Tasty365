import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "bajra-roti",
  emoji: "🫓",
  title: "Bajra Roti",
  hindiTitle: "बाजरे की रोटी",
  description: "Rustic pearl millet flatbreads patted by hand and cooked on a tawa. Hearty, and a winter tradition in Rajasthan and Gujarat.",
  cuisine: "gujarati",
  dishType: "side",
  mealTypes: ["lunch", "dinner"],
  servings: 4,
  prepMinutes: 15,
  cookMinutes: 20,
  difficulty: "medium",
  costBand: "low",
  lifestyle: ["family"],
  ingredients: [
    {"ingredient": "bajra_flour", "quantity": 200, "unit": "g"},
    {"ingredient": "water", "quantity": 150, "unit": "ml", "note": "warm"},
    {"ingredient": "salt", "quantity": 0.25, "unit": "tsp"},
    {"ingredient": "ghee", "quantity": 2, "unit": "tsp", "note": "to serve", "optional": true},
  ],
  steps: [
    {"text": "Mix the flour and salt, then knead in the warm water a little at a time with the heel of your hand until smooth and pliable.", "minutes": 5},
    {"text": "Divide into 8 balls. Knead each ball again briefly just before shaping, since millet dough dries fast."},
    {"text": "Pat each ball between wet palms or on a sheet of plastic into a thick round.", "minutes": 8},
    {"text": "Cook on a hot tawa, sprinkle water on top, flip after a minute, then cook until both sides have brown spots. Brush with a little ghee if you like.", "minutes": 15},
  ],
  tips: ["Serve with garlic chutney, a dal or a green sabzi.", "Knead only what you will cook right away; the dough cracks if left."],
  substitutions: [
  ],
  review: DRAFT,
});
