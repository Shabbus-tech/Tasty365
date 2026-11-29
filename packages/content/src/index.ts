import { compileRecipe, type Recipe } from '@tasty365/core';
import { INGREDIENTS } from './catalogue';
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

/** To add a recipe: create src/recipes/<slug>.ts and list it here. */
const SOURCES = [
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
];

/** All published recipes, compiled (nutrition, diet, allergens and tags derived). */
export const RECIPES: readonly Recipe[] = SOURCES.map((s) => compileRecipe(s, INGREDIENTS)).sort((a, b) =>
  a.title.localeCompare(b.title),
);

const BY_SLUG = new Map(RECIPES.map((r) => [r.slug, r]));

export const getRecipe = (slug: string): Recipe | undefined => BY_SLUG.get(slug);

export { INGREDIENTS, NUTRITION_SOURCE_NOTE } from './catalogue';
