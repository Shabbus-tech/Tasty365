/**
 * Recipes whose method steps don't yet name some of their ingredients (being rewritten so each
 * step says exactly what goes in). The content test fails if this list grows; remove an entry
 * once the steps are fixed. Don't add to it: write new steps that name every ingredient.
 */
export const STEP_GAPS: Readonly<Record<string, readonly string[]>> = {
  "aloo-methi": [
    "potato",
    "coriander_powder"
  ],
  "ambur-chicken-biryani": [
    "bay_leaf",
    "cardamom",
    "cinnamon"
  ],
  "egg-curry": [
    "turmeric",
    "red_chili_powder",
    "coriander_powder",
    "garam_masala"
  ],
  "andhra-tomato-pappu": [
    "green_chili"
  ],
  "asian-sesame-salad": [
    "red_cabbage",
    "red_capsicum"
  ],
  "avial": [
    "carrot",
    "green_beans",
    "drumstick",
    "pumpkin",
    "potato",
    "green_chili"
  ],
  "machher-jhol": [
    "coriander_powder"
  ],
  "bhindi-masala": [
    "turmeric",
    "red_chili_powder",
    "coriander_powder"
  ],
  "bisi-bele-bath": [
    "carrot",
    "green_beans",
    "green_peas",
    "potato"
  ],
  "black-bean-soup": [
    "cumin_seeds",
    "paprika",
    "tomato"
  ],
  "veg-fried-rice": [
    "carrot",
    "green_peas",
    "capsicum",
    "green_cabbage"
  ],
  "butternut-squash-soup": [
    "black_pepper"
  ],
  "chana-masala": [
    "turmeric",
    "red_chili_powder",
    "coriander_powder",
    "garam_masala"
  ],
  "chana-pulao": [
    "red_chili_powder",
    "coriander_powder",
    "garam_masala"
  ],
  "chana-saag": [
    "coriander_powder"
  ],
  "chicken-broccoli-stir-fry": [
    "red_capsicum"
  ],
  "chicken-chettinad": [
    "coriander_powder"
  ],
  "chicken-fajitas": [
    "red_capsicum",
    "capsicum",
    "cumin_seeds",
    "paprika",
    "red_chili_powder"
  ],
  "chicken-manchow-soup": [
    "carrot",
    "green_cabbage",
    "capsicum"
  ],
  "chicken-pulao": [
    "cumin_seeds",
    "bay_leaf",
    "cinnamon",
    "cardamom",
    "green_chili"
  ],
  "chicken-shawarma-bowl": [
    "cumin_seeds",
    "paprika",
    "turmeric",
    "black_pepper"
  ],
  "chickpea-tomato-soup": [
    "tomato"
  ],
  "chole-biryani": [
    "red_chili_powder",
    "coriander_powder",
    "turmeric"
  ],
  "tomato-basil-soup": [
    "tomato"
  ],
  "clear-vegetable-soup": [
    "green_beans",
    "green_cabbage"
  ],
  "coconut-rice": [
    "green_chili"
  ],
  "coleslaw": [
    "red_cabbage"
  ],
  "curd-fruit-parfait": [
    "apple",
    "pomegranate"
  ],
  "dum-aloo": [
    "potato",
    "turmeric",
    "red_chili_powder",
    "coriander_powder"
  ],
  "egg-veggie-muffins": [
    "olive_oil"
  ],
  "egg-lemon-rice-soup": [
    "black_pepper"
  ],
  "fattoush": [
    "cucumber",
    "tomato",
    "red_capsicum",
    "spring_onion",
    "parsley",
    "mint_leaves"
  ],
  "fish-tikka": [
    "red_chili_powder",
    "garam_masala",
    "turmeric"
  ],
  "garden-salad": [
    "iceberg_lettuce",
    "cucumber",
    "tomato",
    "carrot",
    "red_cabbage",
    "onion"
  ],
  "gobi-matar": [
    "turmeric",
    "coriander_powder"
  ],
  "greek-salad": [
    "capsicum"
  ],
  "grilled-chicken-salad": [
    "cucumber",
    "tomato",
    "red_capsicum"
  ],
  "chicken-tikka": [
    "red_chili_powder",
    "garam_masala",
    "cumin_seeds",
    "turmeric"
  ],
  "mutton-curry": [
    "red_chili_powder",
    "coriander_powder",
    "garam_masala"
  ],
  "hummus-veggie-sticks": [
    "carrot",
    "cucumber"
  ],
  "chicken-biryani": [
    "red_chili_powder",
    "turmeric",
    "garam_masala",
    "green_chili",
    "mint_leaves",
    "coriander_leaves"
  ],
  "jeera-aloo": [
    "potato",
    "turmeric",
    "red_chili_powder",
    "coriander_powder"
  ],
  "thalipeeth": [
    "jowar_flour",
    "besan",
    "wheat_flour"
  ],
  "kadai-paneer": [
    "coriander_powder"
  ],
  "kala-chana-chaat": [
    "onion",
    "tomato",
    "cucumber",
    "green_chili",
    "cumin_seeds",
    "red_chili_powder"
  ],
  "kale-potato-soup": [
    "black_pepper"
  ],
  "karela-sabzi": [
    "turmeric",
    "red_chili_powder",
    "coriander_powder"
  ],
  "rogan-josh": [
    "paprika",
    "red_chili_powder",
    "coriander_powder",
    "garam_masala"
  ],
  "keema-biryani": [
    "mutton",
    "red_chili_powder",
    "turmeric",
    "garam_masala"
  ],
  "keema-matar": [
    "mutton",
    "turmeric",
    "coriander_powder",
    "garam_masala"
  ],
  "keema-pav": [
    "mutton",
    "turmeric",
    "coriander_powder"
  ],
  "kerala-chicken-stew": [
    "cinnamon",
    "cardamom",
    "black_pepper"
  ],
  "kerala-egg-roast": [
    "green_chili",
    "turmeric",
    "red_chili_powder",
    "coriander_powder",
    "black_pepper"
  ],
  "kerala-fish-curry": [
    "green_chili",
    "turmeric",
    "red_chili_powder",
    "coriander_powder"
  ],
  "kerala-fish-fry": [
    "red_chili_powder",
    "turmeric",
    "black_pepper"
  ],
  "khaman-dhokla": [
    "green_chili"
  ],
  "kolkata-chicken-biryani": [
    "potato"
  ],
  "prawn-masala": [
    "red_chili_powder",
    "coriander_powder",
    "garam_masala"
  ],
  "konkan-surmai-curry": [
    "red_chili_powder",
    "coriander_powder"
  ],
  "lauki-sabzi": [
    "turmeric",
    "coriander_powder",
    "red_chili_powder"
  ],
  "lemon-coriander-chicken-soup": [
    "carrot",
    "green_cabbage"
  ],
  "lemon-garlic-baked-fish": [
    "tilapia"
  ],
  "lemon-rice": [
    "green_chili"
  ],
  "lentil-soup": [
    "masoor_dal"
  ],
  "light-seafood-chowder": [
    "tilapia"
  ],
  "malabar-chicken-biryani": [
    "bay_leaf",
    "cardamom",
    "cinnamon"
  ],
  "masala-corn-chaat": [
    "onion",
    "tomato",
    "cumin_seeds",
    "salt",
    "coriander_leaves"
  ],
  "masala-oats": [
    "turmeric",
    "red_chili_powder"
  ],
  "peanut-chaat": [
    "onion",
    "tomato",
    "cucumber"
  ],
  "masala-roasted-chickpeas": [
    "red_chili_powder",
    "cumin_seeds",
    "coriander_powder"
  ],
  "masala-omelette": [
    "onion",
    "tomato",
    "capsicum",
    "spinach"
  ],
  "matar-paneer": [
    "turmeric",
    "red_chili_powder",
    "coriander_powder"
  ],
  "methi-thepla": [
    "wheat_flour",
    "besan",
    "turmeric",
    "red_chili_powder",
    "coriander_powder"
  ],
  "mexican-bean-salad": [
    "red_capsicum"
  ],
  "mexican-rice-beans": [
    "cumin_seeds",
    "paprika",
    "red_chili_flakes"
  ],
  "miso-tofu-soup": [
    "bok_choy"
  ],
  "missi-roti": [
    "besan",
    "wheat_flour",
    "cumin_seeds",
    "turmeric"
  ],
  "berry-curd-smoothie": [
    "blueberries"
  ],
  "mixed-vegetable-curry": [
    "carrot",
    "green_beans",
    "cauliflower",
    "green_peas",
    "potato",
    "turmeric",
    "red_chili_powder",
    "coriander_powder"
  ],
  "mor-kuzhambu": [
    "green_chili"
  ],
  "moroccan-chickpea-soup": [
    "cumin_seeds",
    "coriander_powder",
    "paprika",
    "tomato"
  ],
  "mushroom-biryani": [
    "bay_leaf",
    "cardamom",
    "cinnamon",
    "green_chili",
    "red_chili_powder",
    "turmeric",
    "garam_masala"
  ],
  "mushroom-matar": [
    "turmeric",
    "red_chili_powder",
    "coriander_powder",
    "garam_masala"
  ],
  "mushroom-pulao": [
    "garam_masala",
    "black_pepper"
  ],
  "mutton-shorba": [
    "water",
    "onion",
    "ginger",
    "garlic",
    "bay_leaf",
    "cumin_seeds",
    "black_pepper",
    "turmeric",
    "salt"
  ],
  "mutton-vegetable-soup": [
    "carrot",
    "green_beans",
    "potato",
    "green_peas"
  ],
  "tandoori-chicken": [
    "paprika",
    "red_chili_powder",
    "garam_masala",
    "cumin_seeds",
    "turmeric"
  ],
  "palak-chicken": [
    "green_chili"
  ],
  "palak-paneer": [
    "green_chili"
  ],
  "panchmel-dal": [
    "coriander_powder"
  ],
  "paneer-bhurji": [
    "turmeric",
    "red_chili_powder",
    "garam_masala"
  ],
  "paneer-biryani": [
    "red_chili_powder",
    "turmeric",
    "garam_masala"
  ],
  "paneer-paratha": [
    "cumin_seeds",
    "garam_masala"
  ],
  "paneer-tikka": [
    "red_chili_powder",
    "garam_masala",
    "turmeric"
  ],
  "paneer-salad": [
    "red_capsicum",
    "capsicum",
    "onion",
    "tomato",
    "cucumber"
  ],
  "papaya-orange-smoothie": [
    "ginger",
    "lime_juice",
    "water"
  ],
  "peanut-butter-banana-shake": [
    "banana",
    "peanut_butter",
    "dates"
  ],
  "pesarattu": [
    "green_chili"
  ],
  "dosa-coconut-chutney": [
    "green_chili"
  ],
  "potato-leek-soup": [
    "potato"
  ],
  "prawn-vegetable-stir-fry": [
    "broccoli",
    "red_capsicum",
    "green_cabbage"
  ],
  "prawn-pulao": [
    "green_chili"
  ],
  "prawn-tom-yum": [
    "green_chili"
  ],
  "pudina-rice": [
    "green_chili"
  ],
  "pumpkin-spice-smoothie": [
    "nutmeg"
  ],
  "quinoa-salad": [
    "cucumber",
    "tomato",
    "red_capsicum",
    "onion"
  ],
  "quinoa-vegetable-soup": [
    "onion",
    "carrot",
    "celery"
  ],
  "rajma": [
    "turmeric",
    "red_chili_powder",
    "coriander_powder"
  ],
  "rajma-chawal-bowl": [
    "red_chili_powder",
    "coriander_powder",
    "garam_masala"
  ],
  "red-lentil-vegetable-soup": [
    "masoor_dal",
    "onion",
    "carrot",
    "celery"
  ],
  "roasted-red-pepper-soup": [
    "red_capsicum",
    "tomato"
  ],
  "sabudana-khichdi": [
    "green_chili"
  ],
  "sweet-potato-chaat": [
    "sweet_potato"
  ],
  "shakshuka": [
    "red_capsicum"
  ],
  "baked-salmon-vegetables": [
    "broccoli",
    "carrot"
  ],
  "idli": [
    "cooking_oil"
  ],
  "soya-chunks-curry": [
    "turmeric",
    "red_chili_powder",
    "coriander_powder"
  ],
  "sprouts-usal": [
    "turmeric",
    "red_chili_powder",
    "garam_masala"
  ],
  "strawberry-banana-smoothie": [
    "milk"
  ],
  "thai-coconut-vegetable-soup": [
    "red_capsicum",
    "broccoli",
    "carrot",
    "mushrooms",
    "salt"
  ],
  "tofu-berry-protein-smoothie": [
    "strawberries",
    "blueberries"
  ],
  "tomato-cheese-soup": [
    "tomato"
  ],
  "tomato-rice": [
    "tomato",
    "turmeric",
    "red_chili_powder",
    "garam_masala"
  ],
  "tuna-bean-salad": [
    "cucumber",
    "tomato",
    "onion",
    "parsley"
  ],
  "veg-biryani": [
    "carrot",
    "green_beans",
    "cauliflower",
    "green_peas",
    "potato"
  ],
  "vegetable-cutlet": [
    "garam_masala"
  ],
  "masala-dalia": [
    "bulgur"
  ],
  "vegetable-khichdi": [
    "carrot",
    "green_peas",
    "tomato"
  ],
  "vegetable-pulao": [
    "carrot",
    "green_beans",
    "green_peas"
  ],
  "vegetable-rice-soup": [
    "onion",
    "carrot",
    "green_beans",
    "green_peas"
  ],
  "vegetable-sambar": [
    "pumpkin",
    "okra",
    "carrot",
    "onion",
    "tomato"
  ],
  "vegetable-upma": [
    "green_chili"
  ],
  "vermicelli-upma": [
    "green_chili"
  ]
};
