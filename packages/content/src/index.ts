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
];

/** All published recipes, compiled (nutrition, diet, allergens and tags derived). */
export const RECIPES: readonly Recipe[] = SOURCES.map((s) => compileRecipe(s, INGREDIENTS)).sort((a, b) =>
  a.title.localeCompare(b.title),
);

const BY_SLUG = new Map(RECIPES.map((r) => [r.slug, r]));

export const getRecipe = (slug: string): Recipe | undefined => BY_SLUG.get(slug);

export { INGREDIENTS, NUTRITION_SOURCE_NOTE } from './catalogue';
