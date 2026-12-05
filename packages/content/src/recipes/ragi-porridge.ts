import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "ragi-porridge",
  emoji: "🥣",
  title: "Ragi Porridge",
  hindiTitle: "रागी दलिया",
  description: "Smooth finger millet porridge cooked with milk, a little jaggery and cardamom. A warm, filling breakfast for all ages.",
  cuisine: "karnataka",
  dishType: "breakfast",
  mealTypes: ["breakfast"],
  servings: 2,
  prepMinutes: 2,
  cookMinutes: 10,
  difficulty: "easy",
  costBand: "low",
  lifestyle: ["beginner_friendly", "family", "one_pot"],
  ingredients: [
    {"ingredient": "ragi_flour", "quantity": 40, "unit": "g"},
    {"ingredient": "water", "quantity": 200, "unit": "ml"},
    {"ingredient": "milk", "quantity": 250, "unit": "ml"},
    {"ingredient": "jaggery", "quantity": 1, "unit": "tbsp", "note": "grated"},
    {"ingredient": "cardamom", "quantity": 0.25, "unit": "tsp", "note": "powdered"},
    {"ingredient": "almonds", "quantity": 10, "unit": "g", "note": "sliced", "optional": true},
  ],
  steps: [
    {"text": "Whisk the ragi flour into the cold water until completely smooth.", "minutes": 1},
    {"text": "Cook on low heat, stirring all the time, until it thickens and turns glossy.", "minutes": 5},
    {"text": "Pour in the milk and simmer, stirring, for 3–4 minutes.", "minutes": 4},
    {"text": "Turn off the heat and stir in the jaggery and cardamom. Top with almonds."},
  ],
  tips: ["Always mix ragi with cold water first; added to hot liquid it forms lumps.", "Adding the jaggery off the heat stops the milk from splitting."],
  substitutions: [
    {"ingredient": "milk", "with": "Plant milk", "note": "Makes it vegan."},
  ],
  review: DRAFT,
});
