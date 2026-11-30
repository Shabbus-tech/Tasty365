import { compileRecipe, type Recipe } from '@tasty365/core';
import { INGREDIENTS } from './catalogue';
import protein_power_salad from './recipes/protein-power-salad';
import mediterranean_chickpea_salad from './recipes/mediterranean-chickpea-salad';
import grilled_chicken_salad from './recipes/grilled-chicken-salad';
import quinoa_salad from './recipes/quinoa-salad';
import green_goodness_salad from './recipes/green-goodness-salad';
import fruit_salad from './recipes/fruit-salad';
import paneer_salad from './recipes/paneer-salad';
import avocado_salad from './recipes/avocado-salad';
import keto_salad from './recipes/keto-salad';
import caesar_salad from './recipes/caesar-salad';
import greek_salad from './recipes/greek-salad';
import garden_salad from './recipes/garden-salad';
import russian_salad from './recipes/russian-salad';
import coleslaw from './recipes/coleslaw';
import fattoush from './recipes/fattoush';
import tabbouleh from './recipes/tabbouleh';
import caprese_salad from './recipes/caprese-salad';
import mexican_bean_salad from './recipes/mexican-bean-salad';
import asian_sesame_salad from './recipes/asian-sesame-salad';
import waldorf_salad from './recipes/waldorf-salad';
import aloo_gobi from './recipes/aloo-gobi';
import andhra_tomato_pappu from './recipes/andhra-tomato-pappu';
import besan_chilla from './recipes/besan-chilla';
import chana_masala from './recipes/chana-masala';
import chicken_curry from './recipes/chicken-curry';
import curd_rice from './recipes/curd-rice';
import egg_bhurji from './recipes/egg-bhurji';
import gujarati_kadhi from './recipes/gujarati-kadhi';
import jeera_rice from './recipes/jeera-rice';
import kerala_fish_curry from './recipes/kerala-fish-curry';
import masala_oats from './recipes/masala-oats';
import masoor_dal_tadka from './recipes/masoor-dal-tadka';
import moong_dal_chilla from './recipes/moong-dal-chilla';
import moong_sprouts_salad from './recipes/moong-sprouts-salad';
import rajma from './recipes/rajma';
import vegetable_upma from './recipes/vegetable-upma';
import avocado_egg_toast from './recipes/avocado-egg-toast';
import baingan_bharta from './recipes/baingan-bharta';
import banana_oat_pancakes from './recipes/banana-oat-pancakes';
import bhindi_masala from './recipes/bhindi-masala';
import chicken_broccoli_stir_fry from './recipes/chicken-broccoli-stir-fry';
import chicken_burrito_bowl from './recipes/chicken-burrito-bowl';
import chicken_tikka from './recipes/chicken-tikka';
import curd_fruit_parfait from './recipes/curd-fruit-parfait';
import hummus_veggie_sticks from './recipes/hummus-veggie-sticks';
import lauki_sabzi from './recipes/lauki-sabzi';
import lentil_soup from './recipes/lentil-soup';
import masala_omelette from './recipes/masala-omelette';
import minestrone from './recipes/minestrone';
import mushroom_matar from './recipes/mushroom-matar';
import overnight_oats from './recipes/overnight-oats';
import palak_dal from './recipes/palak-dal';
import paneer_bhurji from './recipes/paneer-bhurji';
import peanut_chaat from './recipes/peanut-chaat';
import prawn_masala from './recipes/prawn-masala';
import pumpkin_soup from './recipes/pumpkin-soup';
import shakshuka from './recipes/shakshuka';
import sweet_potato_chaat from './recipes/sweet-potato-chaat';
import tomato_basil_pasta from './recipes/tomato-basil-pasta';
import veg_fried_rice from './recipes/veg-fried-rice';
import vegetable_khichdi from './recipes/vegetable-khichdi';
import vegetable_sambar from './recipes/vegetable-sambar';
import whole_wheat_roti from './recipes/whole-wheat-roti';
import baked_salmon_vegetables from './recipes/baked-salmon-vegetables';
import chicken_biryani from './recipes/chicken-biryani';
import chicken_fajitas from './recipes/chicken-fajitas';
import chicken_shawarma_bowl from './recipes/chicken-shawarma-bowl';
import chicken_soup from './recipes/chicken-soup';
import chingri_malai_curry from './recipes/chingri-malai-curry';
import egg_curry from './recipes/egg-curry';
import egg_fried_rice from './recipes/egg-fried-rice';
import fish_tikka from './recipes/fish-tikka';
import garlic_prawns from './recipes/garlic-prawns';
import keema_matar from './recipes/keema-matar';
import kerala_fish_fry from './recipes/kerala-fish-fry';
import konkan_surmai_curry from './recipes/konkan-surmai-curry';
import lemon_garlic_baked_fish from './recipes/lemon-garlic-baked-fish';
import lemon_pepper_chicken from './recipes/lemon-pepper-chicken';
import machher_jhol from './recipes/machher-jhol';
import mutton_curry from './recipes/mutton-curry';
import mutton_pepper_fry from './recipes/mutton-pepper-fry';
import mutton_shorba from './recipes/mutton-shorba';
import palak_chicken from './recipes/palak-chicken';
import prawn_vegetable_stir_fry from './recipes/prawn-vegetable-stir-fry';
import rogan_josh from './recipes/rogan-josh';
import spinach_mushroom_frittata from './recipes/spinach-mushroom-frittata';
import tandoori_chicken from './recipes/tandoori-chicken';
import tuna_bean_salad from './recipes/tuna-bean-salad';

/** To add a recipe: create src/recipes/<slug>.ts and list it here. */
const SOURCES = [
  protein_power_salad,
  mediterranean_chickpea_salad,
  grilled_chicken_salad,
  quinoa_salad,
  green_goodness_salad,
  fruit_salad,
  paneer_salad,
  avocado_salad,
  keto_salad,
  caesar_salad,
  greek_salad,
  garden_salad,
  russian_salad,
  coleslaw,
  fattoush,
  tabbouleh,
  caprese_salad,
  mexican_bean_salad,
  asian_sesame_salad,
  waldorf_salad,
  aloo_gobi,
  andhra_tomato_pappu,
  besan_chilla,
  chana_masala,
  chicken_curry,
  curd_rice,
  egg_bhurji,
  gujarati_kadhi,
  jeera_rice,
  kerala_fish_curry,
  masala_oats,
  masoor_dal_tadka,
  moong_dal_chilla,
  moong_sprouts_salad,
  rajma,
  vegetable_upma,
  avocado_egg_toast,
  baingan_bharta,
  banana_oat_pancakes,
  bhindi_masala,
  chicken_broccoli_stir_fry,
  chicken_burrito_bowl,
  chicken_tikka,
  curd_fruit_parfait,
  hummus_veggie_sticks,
  lauki_sabzi,
  lentil_soup,
  masala_omelette,
  minestrone,
  mushroom_matar,
  overnight_oats,
  palak_dal,
  paneer_bhurji,
  peanut_chaat,
  prawn_masala,
  pumpkin_soup,
  shakshuka,
  sweet_potato_chaat,
  tomato_basil_pasta,
  veg_fried_rice,
  vegetable_khichdi,
  vegetable_sambar,
  whole_wheat_roti,
  baked_salmon_vegetables,
  chicken_biryani,
  chicken_fajitas,
  chicken_shawarma_bowl,
  chicken_soup,
  chingri_malai_curry,
  egg_curry,
  egg_fried_rice,
  fish_tikka,
  garlic_prawns,
  keema_matar,
  kerala_fish_fry,
  konkan_surmai_curry,
  lemon_garlic_baked_fish,
  lemon_pepper_chicken,
  machher_jhol,
  mutton_curry,
  mutton_pepper_fry,
  mutton_shorba,
  palak_chicken,
  prawn_vegetable_stir_fry,
  rogan_josh,
  spinach_mushroom_frittata,
  tandoori_chicken,
  tuna_bean_salad,
];

/** All published recipes, compiled (nutrition, diet, allergens and tags derived). */
export const RECIPES: readonly Recipe[] = SOURCES.map((s) => compileRecipe(s, INGREDIENTS)).sort((a, b) =>
  a.title.localeCompare(b.title),
);

const BY_SLUG = new Map(RECIPES.map((r) => [r.slug, r]));

export const getRecipe = (slug: string): Recipe | undefined => BY_SLUG.get(slug);

export { INGREDIENTS, NUTRITION_SOURCE_NOTE } from './catalogue';
export { ALLOWED_PHOTO_LICENSES, PHOTO_SLUGS, photoCredit, photoFor, type RecipePhoto } from './photos';
