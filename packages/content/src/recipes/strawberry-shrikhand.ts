import { DRAFT, defineRecipe } from './_define';

export default defineRecipe({
  slug: 'strawberry-shrikhand',
  emoji: '🍓',
  title: 'Strawberry Elaichi Shrikhand',
  hindiTitle: 'स्ट्रॉबेरी श्रीखंड',
  description: 'Thick hung curd whipped with cardamom and mashed strawberries, topped with toasted almonds. No sugar added — the fruit gives a gentle sweetness and the curd stays pleasantly tangy.',
  cuisine: 'maharashtrian',
  dishType: 'dessert',
  mealTypes: ['snack'],
  servings: 4,
  prepMinutes: 15,
  cookMinutes: 3,
  difficulty: 'easy',
  costBand: 'medium',
  lifestyle: ['beginner_friendly'],
  ingredients: [
    { ingredient: 'hung_curd', quantity: 300, unit: 'g' },
    { ingredient: 'strawberries', quantity: 120, unit: 'g', note: 'hulled' },
    { ingredient: 'cardamom', quantity: 0.25, unit: 'tsp' },
    { ingredient: 'almonds', quantity: 20, unit: 'g', note: 'slivered' },
  ],
  steps: [
    { text: 'Toast the almonds in a dry pan on low heat for 2–3 minutes, until golden. Let them cool.', minutes: 3 },
    { text: 'Set aside 4 strawberries for the top. Mash the rest of the strawberries with a fork until juicy but still a little chunky.' },
    { text: 'Whisk the hung curd and cardamom in a bowl until smooth and creamy.' },
    { text: 'Fold the mashed strawberries into the curd, leaving pink ripples.' },
    { text: 'Spoon into 4 small bowls. Slice the saved strawberries and add them with the almonds. Chill for 30 minutes before serving.' },
  ],
  tips: ['Use the ripest strawberries you can find; they make it taste sweeter without sugar.', 'Hang plain curd in a muslin cloth in the fridge for 4–6 hours if you can’t buy hung curd.'],
  substitutions: [{ ingredient: 'strawberries', with: 'Blueberries or ripe mango', note: 'Mango makes it sweeter but adds sugar, so it may no longer count as lower sugar.' }],
  review: DRAFT,
});
