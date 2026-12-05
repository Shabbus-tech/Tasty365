import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  cuisine: "tamil",
  dishType: "rice",
  slug: "kalkandu-sadam",
  emoji: "🍚",
  title: "Kalkandu Sadam (Sweet Rice)",
  hindiTitle: "கல்கண்டு சாதம்",
  description: "A temple-style sweet rice made with rice, milk and kalkandu (rock sugar), finished with ghee, cardamom, cashews and saffron. A festival offering.",
  mealTypes: ["lunch"],
  servings: 4,
  prepMinutes: 10,
  cookMinutes: 35,
  difficulty: "easy",
  costBand: "medium",
  lifestyle: ["family"],
  ingredients: [
    {"ingredient": "rice", "quantity": 120, "unit": "g"},
    {"ingredient": "moong_dal", "quantity": 2, "unit": "tbsp"},
    {"ingredient": "milk", "quantity": 500, "unit": "ml"},
    {"ingredient": "water", "quantity": 250, "unit": "ml"},
    {"ingredient": "sugar", "quantity": 100, "unit": "g", "note": "kalkandu (rock sugar), crushed, or sugar"},
    {"ingredient": "ghee", "quantity": 2, "unit": "tbsp"},
    {"ingredient": "cashews", "quantity": 20, "unit": "g"},
    {"ingredient": "cardamom", "quantity": 0.5, "unit": "tsp", "note": "powdered"},
    {"ingredient": "saffron", "quantity": 1, "unit": "pinch"},
  ],
  steps: [
    {"text": "Wash the rice and moong dal. Pressure-cook with the milk and water for 4 whistles on low heat until very soft. Mash lightly.", "minutes": 20},
    {"text": "Stir in the crushed rock sugar and cook on low heat for 5 minutes, stirring, until it melts and the rice is thick and glossy.", "minutes": 5},
    {"text": "Heat the ghee in a small pan and fry the cashews for 2 minutes until golden. Pour into the rice with the cardamom and saffron and mix.", "minutes": 3},
  ],
  tips: ["Kalkandu is rock sugar; regular sugar works the same way."],
  substitutions: [
  ],
  review: DRAFT,
});
