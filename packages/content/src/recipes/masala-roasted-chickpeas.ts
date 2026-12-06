import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: "masala-roasted-chickpeas",
  emoji: "🫘",
  title: "Masala Roasted Chickpeas",
  hindiTitle: "भुने मसाला चने",
  description: "Crunchy oven-roasted chickpeas coated in chilli, cumin and amchur-style lemon. A crisp, savoury snack to keep in a jar.",
  cuisine: "indian_fusion",
  dishType: "snack",
  mealTypes: ["snack"],
  servings: 4,
  prepMinutes: 10,
  cookMinutes: 35,
  difficulty: "easy",
  costBand: "low",
  lifestyle: ["meal_prep", "tiffin"],
  ingredients: [
    {"ingredient": "canned_chickpeas", "quantity": 400, "unit": "g", "note": "drained, rinsed and patted very dry"},
    {"ingredient": "olive_oil", "quantity": 1, "unit": "tbsp"},
    {"ingredient": "red_chili_powder", "quantity": 0.75, "unit": "tsp"},
    {"ingredient": "cumin_seeds", "quantity": 0.5, "unit": "tsp", "note": "ground"},
    {"ingredient": "coriander_powder", "quantity": 0.5, "unit": "tsp"},
    {"ingredient": "salt", "quantity": 0.5, "unit": "tsp"},
    {"ingredient": "lemon_juice", "quantity": 5, "unit": "ml"},
  ],
  steps: [
    {"text": "Heat the oven to 200 °C. Rub off any loose skins and dry the chickpeas thoroughly with a towel.", "minutes": 5},
    {"text": "Toss the chickpeas with the olive oil and spread on a tray. Roast 30 minutes, shaking halfway, until crisp right through.", "minutes": 30},
    {"text": "While hot, toss with the red chilli powder, ground cumin, coriander powder, salt and lemon juice. Cool completely before storing in an airtight jar.", "minutes": 2},
  ],
  tips: ["They soften if stored before they're completely cool.", "An air fryer at 190°C takes about 15 minutes."],
  substitutions: [
  ],
  review: DRAFT,
});
