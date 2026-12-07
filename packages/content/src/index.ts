import { askableIngredients, compileRecipe, recipeDatabaseProvider, type Recipe } from '@tasty365/core';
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
import beetroot_soup from './recipes/beetroot-soup';
import black_bean_soup from './recipes/black-bean-soup';
import broccoli_soup from './recipes/broccoli-soup';
import butternut_squash_soup from './recipes/butternut-squash-soup';
import cabbage_vegetable_soup from './recipes/cabbage-vegetable-soup';
import carrot_ginger_soup from './recipes/carrot-ginger-soup';
import cauliflower_soup from './recipes/cauliflower-soup';
import celery_apple_soup from './recipes/celery-apple-soup';
import chickpea_tomato_soup from './recipes/chickpea-tomato-soup';
import clear_vegetable_soup from './recipes/clear-vegetable-soup';
import creamy_mushroom_soup from './recipes/creamy-mushroom-soup';
import green_pea_soup from './recipes/green-pea-soup';
import kale_potato_soup from './recipes/kale-potato-soup';
import lemony_orzo_vegetable_soup from './recipes/lemony-orzo-vegetable-soup';
import miso_tofu_soup from './recipes/miso-tofu-soup';
import moroccan_chickpea_soup from './recipes/moroccan-chickpea-soup';
import potato_leek_soup from './recipes/potato-leek-soup';
import quinoa_vegetable_soup from './recipes/quinoa-vegetable-soup';
import red_lentil_vegetable_soup from './recipes/red-lentil-vegetable-soup';
import roasted_red_pepper_soup from './recipes/roasted-red-pepper-soup';
import spinach_pea_soup from './recipes/spinach-pea-soup';
import sweet_corn_soup from './recipes/sweet-corn-soup';
import thai_coconut_vegetable_soup from './recipes/thai-coconut-vegetable-soup';
import tomato_basil_soup from './recipes/tomato-basil-soup';
import vegetable_noodle_soup from './recipes/vegetable-noodle-soup';
import vegetable_rice_soup from './recipes/vegetable-rice-soup';
import white_bean_rosemary_soup from './recipes/white-bean-rosemary-soup';
import zucchini_mint_soup from './recipes/zucchini-mint-soup';
import broccoli_cheddar_soup from './recipes/broccoli-cheddar-soup';
import chicken_kanji from './recipes/chicken-kanji';
import chicken_manchow_soup from './recipes/chicken-manchow-soup';
import chicken_sweet_corn_soup from './recipes/chicken-sweet-corn-soup';
import dahi_shorba from './recipes/dahi-shorba';
import egg_drop_soup from './recipes/egg-drop-soup';
import egg_lemon_rice_soup from './recipes/egg-lemon-rice-soup';
import kerala_fish_soup from './recipes/kerala-fish-soup';
import lemon_coriander_chicken_soup from './recipes/lemon-coriander-chicken-soup';
import light_seafood_chowder from './recipes/light-seafood-chowder';
import mutton_vegetable_soup from './recipes/mutton-vegetable-soup';
import palak_paneer_soup from './recipes/palak-paneer-soup';
import prawn_tom_yum from './recipes/prawn-tom-yum';
import thai_chicken_coconut_soup from './recipes/thai-chicken-coconut-soup';
import tomato_cheese_soup from './recipes/tomato-cheese-soup';

/** To add a recipe: create src/recipes/<slug>.ts and list it here. */
// Breakfast collection (Dec 2026)
import idli from './recipes/idli';
import dosa_coconut_chutney from './recipes/dosa-coconut-chutney';
import rava_idli from './recipes/rava-idli';
import khaman_dhokla from './recipes/khaman-dhokla';
import vermicelli_upma from './recipes/vermicelli-upma';
import aloo_paratha from './recipes/aloo-paratha';
import palak_paratha from './recipes/palak-paratha';
import sabudana_khichdi from './recipes/sabudana-khichdi';
import pesarattu from './recipes/pesarattu';
import rava_appe from './recipes/rava-appe';
import thalipeeth from './recipes/thalipeeth';
import anda_paratha from './recipes/anda-paratha';
import chia_pudding from './recipes/chia-pudding';
import breakfast_burrito from './recipes/breakfast-burrito';
import french_toast from './recipes/french-toast';
import peanut_butter_banana_toast from './recipes/peanut-butter-banana-toast';
import tofu_scramble from './recipes/tofu-scramble';
import chickpea_avocado_toast from './recipes/chickpea-avocado-toast';
import sweet_potato_hash from './recipes/sweet-potato-hash';
import apple_cinnamon_baked_oats from './recipes/apple-cinnamon-baked-oats';
import egg_veggie_muffins from './recipes/egg-veggie-muffins';
import masala_dalia from './recipes/masala-dalia';
// Smoothie collection (Dec 2026)
import mango_lassi_smoothie from './recipes/mango-lassi-smoothie';
import banana_oat_smoothie from './recipes/banana-oat-smoothie';
import berry_curd_smoothie from './recipes/berry-curd-smoothie';
import green_pineapple_smoothie from './recipes/green-pineapple-smoothie';
import strawberry_banana_smoothie from './recipes/strawberry-banana-smoothie';
import chocolate_peanut_butter_smoothie from './recipes/chocolate-peanut-butter-smoothie';
import papaya_orange_smoothie from './recipes/papaya-orange-smoothie';
import date_almond_smoothie from './recipes/date-almond-smoothie';
import beetroot_berry_smoothie from './recipes/beetroot-berry-smoothie';
import carrot_orange_ginger_smoothie from './recipes/carrot-orange-ginger-smoothie';
import watermelon_mint_smoothie from './recipes/watermelon-mint-smoothie';
import avocado_cocoa_smoothie from './recipes/avocado-cocoa-smoothie';
import apple_cinnamon_oat_smoothie from './recipes/apple-cinnamon-oat-smoothie';
import mango_coconut_smoothie from './recipes/mango-coconut-smoothie';
import kiwi_green_smoothie from './recipes/kiwi-green-smoothie';
import blueberry_oat_smoothie from './recipes/blueberry-oat-smoothie';
import pineapple_turmeric_smoothie from './recipes/pineapple-turmeric-smoothie';
import pomegranate_berry_smoothie from './recipes/pomegranate-berry-smoothie';
import tofu_berry_protein_smoothie from './recipes/tofu-berry-protein-smoothie';
import pumpkin_spice_smoothie from './recipes/pumpkin-spice-smoothie';

import dal_makhani from './recipes/dal-makhani';
import chana_dal_tadka from './recipes/chana-dal-tadka';
import moong_dal_tadka from './recipes/moong-dal-tadka';
import gujarati_dal from './recipes/gujarati-dal';
import kerala_parippu_curry from './recipes/kerala-parippu-curry';
import palak_paneer from './recipes/palak-paneer';
import matar_paneer from './recipes/matar-paneer';
import kadai_paneer from './recipes/kadai-paneer';
import dum_aloo from './recipes/dum-aloo';
import mixed_vegetable_curry from './recipes/mixed-vegetable-curry';
import tofu_tikka_masala from './recipes/tofu-tikka-masala';
import lemon_rice from './recipes/lemon-rice';
import vegetable_pulao from './recipes/vegetable-pulao';
import tomato_rice from './recipes/tomato-rice';
import bisi_bele_bath from './recipes/bisi-bele-bath';
import masala_corn_chaat from './recipes/masala-corn-chaat';
import masala_roasted_chickpeas from './recipes/masala-roasted-chickpeas';
import vegetable_cutlet from './recipes/vegetable-cutlet';
import paneer_tikka from './recipes/paneer-tikka';
import cucumber_raita from './recipes/cucumber-raita';
import jeera_aloo from './recipes/jeera-aloo';
import beans_poriyal from './recipes/beans-poriyal';
import cabbage_thoran from './recipes/cabbage-thoran';
import coconut_rice from './recipes/coconut-rice';
import tamarind_rice from './recipes/tamarind-rice';
import ven_pongal from './recipes/ven-pongal';
import ghee_rice from './recipes/ghee-rice';
import pudina_rice from './recipes/pudina-rice';
import matar_pulao from './recipes/matar-pulao';
import veg_biryani from './recipes/veg-biryani';
import paneer_pulao from './recipes/paneer-pulao';
import chana_pulao from './recipes/chana-pulao';
import mushroom_pulao from './recipes/mushroom-pulao';
import kashmiri_pulao from './recipes/kashmiri-pulao';
import egg_biryani from './recipes/egg-biryani';
import chicken_pulao from './recipes/chicken-pulao';
import prawn_pulao from './recipes/prawn-pulao';
import mexican_rice_beans from './recipes/mexican-rice-beans';
import pineapple_fried_rice from './recipes/pineapple-fried-rice';
import bibimbap_bowl from './recipes/bibimbap-bowl';
import mushroom_risotto from './recipes/mushroom-risotto';
import vegetable_paella from './recipes/vegetable-paella';
import teriyaki_tofu_rice_bowl from './recipes/teriyaki-tofu-rice-bowl';
import mutton_biryani from './recipes/mutton-biryani';
import keema_biryani from './recipes/keema-biryani';
import kolkata_chicken_biryani from './recipes/kolkata-chicken-biryani';
import malabar_chicken_biryani from './recipes/malabar-chicken-biryani';
import ambur_chicken_biryani from './recipes/ambur-chicken-biryani';
import prawn_biryani from './recipes/prawn-biryani';
import fish_biryani from './recipes/fish-biryani';
import paneer_biryani from './recipes/paneer-biryani';
import mushroom_biryani from './recipes/mushroom-biryani';
import chole_biryani from './recipes/chole-biryani';
import kanda_poha from './recipes/kanda-poha';
import vegetable_uttapam from './recipes/vegetable-uttapam';
import ragi_dosa from './recipes/ragi-dosa';
import methi_thepla from './recipes/methi-thepla';
import ragi_porridge from './recipes/ragi-porridge';
import oats_idli from './recipes/oats-idli';
import bajra_roti from './recipes/bajra-roti';
import missi_roti from './recipes/missi-roti';
import tomato_rasam from './recipes/tomato-rasam';
import panchmel_dal from './recipes/panchmel-dal';
import moong_dal_kootu from './recipes/moong-dal-kootu';
import toor_dal_fry from './recipes/toor-dal-fry';
import paneer_butter_masala from './recipes/paneer-butter-masala';
import avial from './recipes/avial';
import mor_kuzhambu from './recipes/mor-kuzhambu';
import chana_saag from './recipes/chana-saag';
import soya_chunks_curry from './recipes/soya-chunks-curry';
import chicken_chettinad from './recipes/chicken-chettinad';
import kerala_chicken_stew from './recipes/kerala-chicken-stew';
import butter_chicken from './recipes/butter-chicken';
import goan_fish_curry from './recipes/goan-fish-curry';
import kerala_egg_roast from './recipes/kerala-egg-roast';
import aloo_methi from './recipes/aloo-methi';
import gobi_matar from './recipes/gobi-matar';
import karela_sabzi from './recipes/karela-sabzi';
import sprouts_usal from './recipes/sprouts-usal';
import roasted_makhana from './recipes/roasted-makhana';
import kala_chana_chaat from './recipes/kala-chana-chaat';
import bombay_veg_sandwich from './recipes/bombay-veg-sandwich';
import rajma_chawal_bowl from './recipes/rajma-chawal-bowl';
import paneer_paratha from './recipes/paneer-paratha';
import peanut_butter_banana_shake from './recipes/peanut-butter-banana-shake';
import dry_fruit_oats_porridge from './recipes/dry-fruit-oats-porridge';
import egg_kathi_roll from './recipes/egg-kathi-roll';
import chicken_kathi_roll from './recipes/chicken-kathi-roll';
import soya_chunks_pulao from './recipes/soya-chunks-pulao';
import chicken_tikka_rice_bowl from './recipes/chicken-tikka-rice-bowl';
import keema_pav from './recipes/keema-pav';
import tofu_peanut_noodles from './recipes/tofu-peanut-noodles';
import chickpea_quinoa_bowl from './recipes/chickpea-quinoa-bowl';
import andhra_chicken_biryani from './recipes/andhra-chicken-biryani';
import andhra_mutton_biryani from './recipes/andhra-mutton-biryani';
import andhra_prawn_biryani from './recipes/andhra-prawn-biryani';
import vijayawada_chicken_biryani from './recipes/vijayawada-chicken-biryani';
import guntur_chicken_biryani from './recipes/guntur-chicken-biryani';
import nellore_chicken_biryani from './recipes/nellore-chicken-biryani';
import rayalaseema_chicken_biryani from './recipes/rayalaseema-chicken-biryani';
import natu_kodi_biryani from './recipes/natu-kodi-biryani';
import ulavacharu_chicken_biryani from './recipes/ulavacharu-chicken-biryani';
import ulavacharu_mutton_biryani from './recipes/ulavacharu-mutton-biryani';
import gutti_vankaya_biryani from './recipes/gutti-vankaya-biryani';
import gongura_chicken_biryani from './recipes/gongura-chicken-biryani';
import aaku_kuralu_biryani from './recipes/aaku-kuralu-biryani';
import andhra_vegetable_biryani from './recipes/andhra-vegetable-biryani';
import kaju_biryani from './recipes/kaju-biryani';
import gongura_rice from './recipes/gongura-rice';
import tomato_pappu_annam from './recipes/tomato-pappu-annam';
import pappu_charu_annam from './recipes/pappu-charu-annam';
import pulihora from './recipes/pulihora';
import mamidikaya_pulihora from './recipes/mamidikaya-pulihora';
import kobbari_annam from './recipes/kobbari-annam';
import kothimeera_annam from './recipes/kothimeera-annam';
import vankaya_annam from './recipes/vankaya-annam';
import dondakaya_annam from './recipes/dondakaya-annam';
import dosakaya_pappu_rice from './recipes/dosakaya-pappu-rice';
import royyala_pulao from './recipes/royyala-pulao';
import kodi_pulao from './recipes/kodi-pulao';
import raju_gari_kodi_pulao from './recipes/raju-gari-kodi-pulao';
import andhra_mutton_pulao from './recipes/andhra-mutton-pulao';
import nimmakaya_pulihora from './recipes/nimmakaya-pulihora';
import andhra_tomato_rice from './recipes/andhra-tomato-rice';
import karam_podi_annam from './recipes/karam-podi-annam';
import hyderabadi_mutton_dum_biryani from './recipes/hyderabadi-mutton-dum-biryani';
import hyderabadi_veg_dum_biryani from './recipes/hyderabadi-veg-dum-biryani';
import hyderabadi_egg_biryani from './recipes/hyderabadi-egg-biryani';
import hyderabadi_prawn_biryani from './recipes/hyderabadi-prawn-biryani';
import kacchi_chicken_biryani from './recipes/kacchi-chicken-biryani';
import pakki_mutton_biryani from './recipes/pakki-mutton-biryani';
import bagara_rice from './recipes/bagara-rice';
import hyderabadi_tahari from './recipes/hyderabadi-tahari';
import double_masala_chicken_biryani from './recipes/double-masala-chicken-biryani';
import talawa_gosht_biryani from './recipes/talawa-gosht-biryani';
import mirchi_ka_salan_rice from './recipes/mirchi-ka-salan-rice';
import khichdi_khatta from './recipes/khichdi-khatta';
import til_rice from './recipes/til-rice';
import hyderabadi_zafrani_pulao from './recipes/hyderabadi-zafrani-pulao';
import boneless_chicken_dum_biryani from './recipes/boneless-chicken-dum-biryani';
import kuska_rice from './recipes/kuska-rice';
import kaju_pulao from './recipes/kaju-pulao';
import egg_pulao from './recipes/egg-pulao';
import raw_jackfruit_biryani from './recipes/raw-jackfruit-biryani';
import chicken_pot_biryani from './recipes/chicken-pot-biryani';
import white_chicken_biryani from './recipes/white-chicken-biryani';
import avakaya_chicken_biryani from './recipes/avakaya-chicken-biryani';
import paneer_kofta_biryani from './recipes/paneer-kofta-biryani';
import chettinad_chicken_biryani from './recipes/chettinad-chicken-biryani';
import hariyali_veg_dum_biryani from './recipes/hariyali-veg-dum-biryani';
import tomato_coconut_pulao from './recipes/tomato-coconut-pulao';
import tamil_nadu_chicken_biryani from './recipes/tamil-nadu-chicken-biryani';
import dindigul_thalappakatti_biryani from './recipes/dindigul-thalappakatti-biryani';
import kongunadu_chicken_biryani from './recipes/kongunadu-chicken-biryani';
import seeraga_samba_chicken_biryani from './recipes/seeraga-samba-chicken-biryani';
import seeraga_samba_mutton_biryani from './recipes/seeraga-samba-mutton-biryani';
import chettinad_vegetable_biryani from './recipes/chettinad-vegetable-biryani';
import curry_leaves_rice from './recipes/curry-leaves-rice';
import ellu_sadam from './recipes/ellu-sadam';
import peanut_rice from './recipes/peanut-rice';
import milagu_sadam from './recipes/milagu-sadam';
import sambar_sadam from './recipes/sambar-sadam';
import rasam_sadam from './recipes/rasam-sadam';
import kalkandu_sadam from './recipes/kalkandu-sadam';
import malabar_mutton_biryani from './recipes/malabar-mutton-biryani';
import kerala_prawn_biryani from './recipes/kerala-prawn-biryani';
import kerala_egg_biryani from './recipes/kerala-egg-biryani';
import kerala_beef_biryani from './recipes/kerala-beef-biryani';
import kerala_vegetable_pulao from './recipes/kerala-vegetable-pulao';
import kerala_chicken_pulao from './recipes/kerala-chicken-pulao';
import coconut_milk_rice from './recipes/coconut-milk-rice';
import kappa_and_rice_meal from './recipes/kappa-and-rice-meal';
import kerala_matta_rice_kanji from './recipes/kerala-matta-rice-kanji';
import donne_chicken_biryani from './recipes/donne-chicken-biryani';
import karnataka_vegetable_pulao from './recipes/karnataka-vegetable-pulao';
import karnataka_mutton_pulao from './recipes/karnataka-mutton-pulao';
import vangi_bath from './recipes/vangi-bath';
import capsicum_bath from './recipes/capsicum-bath';
import avarekalu_pulao from './recipes/avarekalu-pulao';
import lucknowi_chicken_biryani from './recipes/lucknowi-chicken-biryani';
import mughlai_chicken_biryani from './recipes/mughlai-chicken-biryani';
import mughlai_vegetable_biryani from './recipes/mughlai-vegetable-biryani';
import delhi_chicken_biryani from './recipes/delhi-chicken-biryani';
import kolkata_mutton_biryani from './recipes/kolkata-mutton-biryani';
import soya_chunks_biryani from './recipes/soya-chunks-biryani';
import shahi_pulao from './recipes/shahi-pulao';
import vegetable_tehri from './recipes/vegetable-tehri';
import matar_khichdi from './recipes/matar-khichdi';
import palak_khichdi from './recipes/palak-khichdi';
import chole_chawal from './recipes/chole-chawal';
import dal_chawal from './recipes/dal-chawal';
import kadhi_chawal from './recipes/kadhi-chawal';
import basanti_pulao from './recipes/basanti-pulao';
import gobindobhog_pulao from './recipes/gobindobhog-pulao';
import kolkata_egg_biryani from './recipes/kolkata-egg-biryani';
import bhoger_khichuri from './recipes/bhoger-khichuri';
import bhuna_khichuri from './recipes/bhuna-khichuri';
import bengali_fish_pulao from './recipes/bengali-fish-pulao';
import chingri_pulao from './recipes/chingri-pulao';
import bengali_fried_rice from './recipes/bengali-fried-rice';
import ragi_ladoo from './recipes/ragi-ladoo';
import rice_kheer from './recipes/rice-kheer';
import date_nut_ladoo from './recipes/date-nut-ladoo';
import sooji_halwa from './recipes/sooji-halwa';
import mango_shrikhand from './recipes/mango-shrikhand';
import seviyan_kheer from './recipes/seviyan-kheer';
import makhana_kheer from './recipes/makhana-kheer';
import gajar_halwa from './recipes/gajar-halwa';
import strawberry_shrikhand from './recipes/strawberry-shrikhand';
import cocoa_almond_bites from './recipes/cocoa-almond-bites';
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
  beetroot_soup,
  black_bean_soup,
  broccoli_soup,
  butternut_squash_soup,
  cabbage_vegetable_soup,
  carrot_ginger_soup,
  cauliflower_soup,
  celery_apple_soup,
  chickpea_tomato_soup,
  clear_vegetable_soup,
  creamy_mushroom_soup,
  green_pea_soup,
  kale_potato_soup,
  lemony_orzo_vegetable_soup,
  miso_tofu_soup,
  moroccan_chickpea_soup,
  potato_leek_soup,
  quinoa_vegetable_soup,
  red_lentil_vegetable_soup,
  roasted_red_pepper_soup,
  spinach_pea_soup,
  sweet_corn_soup,
  thai_coconut_vegetable_soup,
  tomato_basil_soup,
  vegetable_noodle_soup,
  vegetable_rice_soup,
  white_bean_rosemary_soup,
  zucchini_mint_soup,
  broccoli_cheddar_soup,
  chicken_kanji,
  chicken_manchow_soup,
  chicken_sweet_corn_soup,
  dahi_shorba,
  egg_drop_soup,
  egg_lemon_rice_soup,
  kerala_fish_soup,
  lemon_coriander_chicken_soup,
  light_seafood_chowder,
  mutton_vegetable_soup,
  palak_paneer_soup,
  prawn_tom_yum,
  thai_chicken_coconut_soup,
  tomato_cheese_soup,
  idli,
  dosa_coconut_chutney,
  rava_idli,
  khaman_dhokla,
  vermicelli_upma,
  aloo_paratha,
  palak_paratha,
  sabudana_khichdi,
  pesarattu,
  rava_appe,
  thalipeeth,
  anda_paratha,
  chia_pudding,
  breakfast_burrito,
  french_toast,
  peanut_butter_banana_toast,
  tofu_scramble,
  chickpea_avocado_toast,
  sweet_potato_hash,
  apple_cinnamon_baked_oats,
  egg_veggie_muffins,
  masala_dalia,
  mango_lassi_smoothie,
  banana_oat_smoothie,
  berry_curd_smoothie,
  green_pineapple_smoothie,
  strawberry_banana_smoothie,
  chocolate_peanut_butter_smoothie,
  papaya_orange_smoothie,
  date_almond_smoothie,
  beetroot_berry_smoothie,
  carrot_orange_ginger_smoothie,
  watermelon_mint_smoothie,
  avocado_cocoa_smoothie,
  apple_cinnamon_oat_smoothie,
  mango_coconut_smoothie,
  kiwi_green_smoothie,
  blueberry_oat_smoothie,
  pineapple_turmeric_smoothie,
  pomegranate_berry_smoothie,
  tofu_berry_protein_smoothie,
  pumpkin_spice_smoothie,
  dal_makhani,
  chana_dal_tadka,
  moong_dal_tadka,
  gujarati_dal,
  kerala_parippu_curry,
  palak_paneer,
  matar_paneer,
  kadai_paneer,
  dum_aloo,
  mixed_vegetable_curry,
  tofu_tikka_masala,
  lemon_rice,
  vegetable_pulao,
  tomato_rice,
  bisi_bele_bath,
  masala_corn_chaat,
  masala_roasted_chickpeas,
  vegetable_cutlet,
  paneer_tikka,
  cucumber_raita,
  jeera_aloo,
  beans_poriyal,
  cabbage_thoran,
  coconut_rice,
  tamarind_rice,
  ven_pongal,
  ghee_rice,
  pudina_rice,
  matar_pulao,
  veg_biryani,
  paneer_pulao,
  chana_pulao,
  mushroom_pulao,
  kashmiri_pulao,
  egg_biryani,
  chicken_pulao,
  prawn_pulao,
  mexican_rice_beans,
  pineapple_fried_rice,
  bibimbap_bowl,
  mushroom_risotto,
  vegetable_paella,
  teriyaki_tofu_rice_bowl,
  mutton_biryani,
  keema_biryani,
  kolkata_chicken_biryani,
  malabar_chicken_biryani,
  ambur_chicken_biryani,
  prawn_biryani,
  fish_biryani,
  paneer_biryani,
  mushroom_biryani,
  chole_biryani,
  kanda_poha,
  vegetable_uttapam,
  ragi_dosa,
  methi_thepla,
  ragi_porridge,
  oats_idli,
  bajra_roti,
  missi_roti,
  tomato_rasam,
  panchmel_dal,
  moong_dal_kootu,
  toor_dal_fry,
  paneer_butter_masala,
  avial,
  mor_kuzhambu,
  chana_saag,
  soya_chunks_curry,
  chicken_chettinad,
  kerala_chicken_stew,
  butter_chicken,
  goan_fish_curry,
  kerala_egg_roast,
  aloo_methi,
  gobi_matar,
  karela_sabzi,
  sprouts_usal,
  roasted_makhana,
  kala_chana_chaat,
  bombay_veg_sandwich,
  rajma_chawal_bowl,
  paneer_paratha,
  peanut_butter_banana_shake,
  dry_fruit_oats_porridge,
  egg_kathi_roll,
  chicken_kathi_roll,
  soya_chunks_pulao,
  chicken_tikka_rice_bowl,
  keema_pav,
  tofu_peanut_noodles,
  chickpea_quinoa_bowl,
  andhra_chicken_biryani,
  andhra_mutton_biryani,
  andhra_prawn_biryani,
  vijayawada_chicken_biryani,
  guntur_chicken_biryani,
  nellore_chicken_biryani,
  rayalaseema_chicken_biryani,
  natu_kodi_biryani,
  ulavacharu_chicken_biryani,
  ulavacharu_mutton_biryani,
  gutti_vankaya_biryani,
  gongura_chicken_biryani,
  aaku_kuralu_biryani,
  andhra_vegetable_biryani,
  kaju_biryani,
  gongura_rice,
  tomato_pappu_annam,
  pappu_charu_annam,
  pulihora,
  mamidikaya_pulihora,
  kobbari_annam,
  kothimeera_annam,
  vankaya_annam,
  dondakaya_annam,
  dosakaya_pappu_rice,
  royyala_pulao,
  kodi_pulao,
  raju_gari_kodi_pulao,
  andhra_mutton_pulao,
  nimmakaya_pulihora,
  andhra_tomato_rice,
  karam_podi_annam,
  hyderabadi_mutton_dum_biryani,
  hyderabadi_veg_dum_biryani,
  hyderabadi_egg_biryani,
  hyderabadi_prawn_biryani,
  kacchi_chicken_biryani,
  pakki_mutton_biryani,
  bagara_rice,
  hyderabadi_tahari,
  double_masala_chicken_biryani,
  talawa_gosht_biryani,
  mirchi_ka_salan_rice,
  khichdi_khatta,
  til_rice,
  hyderabadi_zafrani_pulao,
  boneless_chicken_dum_biryani,
  kuska_rice,
  kaju_pulao,
  egg_pulao,
  raw_jackfruit_biryani,
  chicken_pot_biryani,
  white_chicken_biryani,
  avakaya_chicken_biryani,
  paneer_kofta_biryani,
  chettinad_chicken_biryani,
  hariyali_veg_dum_biryani,
  tomato_coconut_pulao,
  tamil_nadu_chicken_biryani,
  dindigul_thalappakatti_biryani,
  kongunadu_chicken_biryani,
  seeraga_samba_chicken_biryani,
  seeraga_samba_mutton_biryani,
  chettinad_vegetable_biryani,
  curry_leaves_rice,
  ellu_sadam,
  peanut_rice,
  milagu_sadam,
  sambar_sadam,
  rasam_sadam,
  kalkandu_sadam,
  malabar_mutton_biryani,
  kerala_prawn_biryani,
  kerala_egg_biryani,
  kerala_beef_biryani,
  kerala_vegetable_pulao,
  kerala_chicken_pulao,
  coconut_milk_rice,
  kappa_and_rice_meal,
  kerala_matta_rice_kanji,
  donne_chicken_biryani,
  karnataka_vegetable_pulao,
  karnataka_mutton_pulao,
  vangi_bath,
  capsicum_bath,
  avarekalu_pulao,
  lucknowi_chicken_biryani,
  mughlai_chicken_biryani,
  mughlai_vegetable_biryani,
  delhi_chicken_biryani,
  kolkata_mutton_biryani,
  soya_chunks_biryani,
  shahi_pulao,
  vegetable_tehri,
  matar_khichdi,
  palak_khichdi,
  chole_chawal,
  dal_chawal,
  kadhi_chawal,
  basanti_pulao,
  gobindobhog_pulao,
  kolkata_egg_biryani,
  bhoger_khichuri,
  bhuna_khichuri,
  bengali_fish_pulao,
  chingri_pulao,
  bengali_fried_rice,
  ragi_ladoo,
  rice_kheer,
  date_nut_ladoo,
  sooji_halwa,
  mango_shrikhand,
  seviyan_kheer,
  makhana_kheer,
  gajar_halwa,
  strawberry_shrikhand,
  cocoa_almond_bites,
];

/** All published recipes, compiled (nutrition, diet, allergens and tags derived). */
export const RECIPES: readonly Recipe[] = SOURCES.map((s) => compileRecipe(s, INGREDIENTS)).sort((a, b) =>
  a.title.localeCompare(b.title),
);

const BY_SLUG = new Map(RECIPES.map((r) => [r.slug, r]));

/** Publishing order (slug → index; higher = added more recently), for the "Newest" sort. */
export const RECIPE_ADDED_ORDER: ReadonlyMap<string, number> = new Map(SOURCES.map((s, i) => [s.slug, i]));

export const getRecipe = (slug: string): Recipe | undefined => BY_SLUG.get(slug);

export { INGREDIENTS, NUTRITION_SOURCE_NOTE } from './catalogue';
export { ALLOWED_PHOTO_LICENSES, PHOTO_SLUGS, photoCredit, photoFor, type RecipePhoto } from './photos';
export { BROWSE_CATEGORIES, HOME_ROWS, browseQuery, homeRowsFor, pickRecipes, type BrowseFilter, type HomeRow } from './browse';
export { INGREDIENT_EMOJI, ingredientEmoji } from './ingredient-emoji';

/** The "Ask" assistant over this recipe database (see core/assistant.ts). */
export const ASK_INGREDIENTS = askableIngredients(INGREDIENTS);
export const askAssistant = recipeDatabaseProvider(RECIPES, ASK_INGREDIENTS);
