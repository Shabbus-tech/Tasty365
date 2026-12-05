/**
 * A picture for each catalogue ingredient, shown beside ingredient lists and method steps.
 * Emoji rather than photos: they need no image licences or downloads, and render on every device.
 * Where no emoji exists for the food itself, the closest everyday picture is used (a jar for spices).
 */
const SPICE = '🫙';
const PULSE = '🫘';
const GRAIN = '🌾';
const HERB = '🌿';
const LEAFY = '🥬';
const FISH = '🐟';
const CHEESE = '🧀';

export const INGREDIENT_EMOJI: Readonly<Record<string, string>> = {
  // pulses and grains
  moong_dal: PULSE, masoor_dal: PULSE, toor_dal: PULSE, urad_dal: PULSE, chana_dal: PULSE, whole_urad: PULSE, green_moong: PULSE,
  chickpeas: PULSE, canned_chickpeas: PULSE, kala_chana: PULSE, rajma: PULSE, black_beans: PULSE, white_beans: PULSE,
  horse_gram: PULSE, soya_chunks: PULSE, moong_sprouts: '🌱',
  rice: '🍚', brown_rice: '🍚', poha: '🍚', besan: GRAIN, sooji: GRAIN, oats: GRAIN, quinoa: GRAIN, bulgur: GRAIN,
  wheat_flour: GRAIN, jowar_flour: GRAIN, ragi_flour: GRAIN, bajra_flour: GRAIN, sabudana: '⚪', makhana: '⚪',
  wholewheat_bread: '🍞', pita_bread: '🫓', wholewheat_tortilla: '🫓', wholewheat_pasta: '🍝', orzo: '🍝',
  rice_noodles: '🍜', vermicelli: '🍜',
  // vegetables
  onion: '🧅', spring_onion: '🧅', leek: LEAFY, tomato: '🍅', garlic: '🧄', ginger: '🫚', green_chili: '🌶️',
  dry_red_chili: '🌶️', spinach: LEAFY, methi_leaves: HERB, gongura: '🍃', kale: LEAFY, bok_choy: LEAFY,
  romaine_lettuce: LEAFY, iceberg_lettuce: LEAFY, green_cabbage: LEAFY, red_cabbage: LEAFY, celery: LEAFY,
  raisins: '🍇', potato: '🥔', sweet_potato: '🍠', tapioca: '🍠', carrot: '🥕', beetroot: '🟣', green_peas: '🫛', green_beans: '🫛', avarekalu: '🫛', okra: '🫛',
  drumstick: '🫛', cauliflower: '🥦', broccoli: '🥦', capsicum: '🫑', red_capsicum: '🫑', cucumber: '🥒',
  zucchini: '🥒', bottle_gourd: '🥒', bitter_gourd: '🥒', ivy_gourd: '🥒', eggplant: '🍆', mushrooms: '🍄',
  pumpkin: '🎃', butternut_squash: '🎃', sweet_corn: '🌽', avocado: '🥑', black_olives: '🫒',
  // herbs
  coriander_leaves: HERB, mint_leaves: HERB, parsley: HERB, basil: HERB, oregano: HERB, thyme: HERB, rosemary: HERB,
  sage: HERB, dill: HERB, lemongrass: HERB, curry_leaves: '🍃', bay_leaf: '🍃',
  // fruit
  lemon_juice: '🍋', lime_juice: '🍋', apple: '🍎', banana: '🍌', papaya: '🍈', pomegranate: '🔴', orange: '🍊',
  grapes: '🍇', pineapple: '🍍', mango: '🥭', raw_mango: '🥭', strawberries: '🍓', blueberries: '🫐', kiwi: '🥝',
  watermelon: '🍉', raw_jackfruit: '🍈', dates: '🌴', fresh_coconut: '🥥', tamarind: '🌰',
  // dairy, eggs, meat and fish
  ghee: '🧈', butter: '🧈', fresh_cream: '🥛', curd: '🥣', hung_curd: '🥣', milk: '🥛', plant_milk: '🥛', egg: '🥚',
  paneer: CHEESE, feta: CHEESE, parmesan: CHEESE, mozzarella: CHEESE, cheddar: CHEESE, tofu: '⬜', miso: '🥣',
  beef: '🥩', chicken_thigh: '🍗', chicken_breast: '🍗', mutton: '🍖', prawns: '🦐', mackerel: FISH, rohu: FISH, surmai: FISH,
  salmon: FISH, tilapia: FISH, tuna_canned: FISH,
  // oils, nuts and seeds
  cooking_oil: '🫗', mustard_oil: '🫗', sesame_oil: '🫗', olive_oil: '🫒', coconut_oil: '🥥', coconut_milk: '🥥',
  peanuts: '🥜', peanut_butter: '🥜', cashews: '🥜', walnuts: '🌰', almonds: '🌰', sesame_seeds: SPICE,
  chia_seeds: SPICE, flax_seeds: SPICE, tahini: SPICE,
  // spices and pantry
  salt: '🧂', baking_soda: '🧂', cumin_seeds: SPICE, mustard_seeds: SPICE, fennel_seeds: SPICE, turmeric: SPICE,
  coriander_powder: SPICE, garam_masala: SPICE, black_pepper: SPICE, hing: SPICE, sumac: SPICE, nutmeg: '🌰',
  red_chili_powder: '🌶️', red_chili_flakes: '🌶️', paprika: '🌶️', cardamom: '🫛', cinnamon: '🪵', saffron: '🌸',
  curry_paste: SPICE, mustard_paste: SPICE, sugar: '🍬', jaggery: '🍯', honey: '🍯', cocoa_powder: '🍫',
  cornstarch: '🌽', soy_sauce: '🍶', vinegar: '🍶', balsamic_vinegar: '🍶', water: '💧',
};

/** The picture for an ingredient id (a plate for anything not yet in the list). */
export const ingredientEmoji = (id: string): string => INGREDIENT_EMOJI[id] ?? '🍽️';
