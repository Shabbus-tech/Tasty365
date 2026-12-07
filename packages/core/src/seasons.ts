import { addDays } from './planner';
import type { Recipe } from './recipe';
import { INDIAN_CUISINES, type Cuisine } from './vocabulary';

/**
 * Festival and seasonal calendar. Recipe matches are derived from recipe facts
 * (ingredients, cuisine, diet, dish type) — never hand-picked per recipe.
 */

// ---------------------------------------------------------------------------
// Seasons (India Meteorological Department's four seasons)
// ---------------------------------------------------------------------------

export type Season = 'winter' | 'summer' | 'monsoon' | 'post_monsoon';

export const SEASONS: Record<Season, { label: string; months: string; produce: readonly string[]; dishTypes: readonly NonNullable<Recipe['dishType']>[]; note: string }> = {
  winter: {
    label: 'Winter',
    months: 'Dec–Feb',
    produce: ['carrot', 'spinach', 'green_peas', 'cauliflower', 'green_cabbage', 'red_cabbage', 'beetroot', 'sweet_potato', 'orange', 'spring_onion', 'broccoli', 'dill', 'pomegranate', 'leek', 'kale'],
    dishTypes: ['soup', 'dal', 'curry'],
    note: 'Peak season for carrots, peas, greens and oranges — warming soups and dals.',
  },
  summer: {
    label: 'Summer',
    months: 'Mar–May',
    produce: ['cucumber', 'bottle_gourd', 'okra', 'mint_leaves', 'grapes', 'pumpkin', 'eggplant', 'papaya', 'pineapple', 'mango', 'watermelon'],
    dishTypes: ['salad', 'side', 'smoothie'],
    note: 'Cooling cucumber, gourds, mint, mangoes and watermelon — lighter salads, sides and smoothies.',
  },
  monsoon: {
    label: 'Monsoon',
    months: 'Jun–Sep',
    produce: ['sweet_corn', 'bottle_gourd', 'pumpkin', 'green_beans', 'okra', 'eggplant'],
    dishTypes: ['soup', 'snack'],
    note: 'Corn, gourds and beans — hot soups and snacks for rainy days.',
  },
  post_monsoon: {
    label: 'Autumn',
    months: 'Oct–Nov',
    produce: ['pumpkin', 'sweet_potato', 'green_beans', 'cauliflower', 'pomegranate', 'spinach', 'green_peas'],
    dishTypes: ['soup', 'curry', 'rice'],
    note: 'Pumpkin, sweet potato and the first winter vegetables.',
  },
};

export function seasonFor(dateKey: string): Season {
  const m = Number(dateKey.slice(5, 7));
  return m === 12 || m <= 2 ? 'winter' : m <= 5 ? 'summer' : m <= 9 ? 'monsoon' : 'post_monsoon';
}

export interface SeasonalMatch {
  recipe: Recipe;
  /** Seasonal produce the recipe uses (ingredient names). */
  produce: string[];
}

/** Recipes using this season's produce, most seasonal first; matching dish types break ties. */
export function seasonalRecipes(recipes: readonly Recipe[], season: Season): SeasonalMatch[] {
  const s = SEASONS[season];
  const inSeason = new Set(s.produce);
  return recipes
    .map((recipe) => ({
      recipe,
      produce: [...new Set(recipe.ingredients.filter((l) => !l.optional && inSeason.has(l.ingredient)).map((l) => l.name))],
    }))
    .filter((m) => m.produce.length > 0)
    .sort(
      (a, b) =>
        b.produce.length - a.produce.length ||
        Number(!!b.recipe.dishType && s.dishTypes.includes(b.recipe.dishType)) - Number(!!a.recipe.dishType && s.dishTypes.includes(a.recipe.dishType)) ||
        a.recipe.title.localeCompare(b.recipe.title),
    );
}

// ---------------------------------------------------------------------------
// Festivals
// ---------------------------------------------------------------------------

const INDIAN = new Set<Cuisine>(INDIAN_CUISINES);
const isIndian = (r: Recipe) => INDIAN.has(r.cuisine);
const isVeg = (r: Recipe) => r.diet === 'vegan' || r.diet === 'vegetarian';
const uses = (r: Recipe, ...ids: string[]) => r.ingredients.some((l) => !l.optional && ids.includes(l.ingredient));
/** No onion or garlic anywhere in the recipe (as cooked for many festival days). */
export const noOnionGarlic = (r: Recipe) => !r.ingredients.some((l) => ['onion', 'garlic', 'spring_onion', 'leek'].includes(l.ingredient));

export interface Festival {
  id: string;
  name: string;
  /** Main day (YYYY-MM-DD). */
  date: string;
  /** Last day for multi-day festivals. */
  endDate?: string;
  /** Lunar festivals can differ by a day by region or moon sighting. */
  approximate?: boolean;
  /** What the suggestions are — shown to the user so the rule is clear. */
  idea: string;
  match: (r: Recipe) => boolean;
}

const rules = {
  christmas: (r: Recipe) => ['continental', 'french', 'italian', 'american', 'mediterranean', 'greek'].includes(r.cuisine) && ['soup', 'main', 'salad', 'side'].includes(r.dishType ?? ''),
  harvest: (r: Recipe) => isIndian(r) && isVeg(r) && (uses(r, 'sesame_seeds', 'jaggery', 'peanuts', 'sweet_corn') || (uses(r, 'rice') && uses(r, 'moong_dal')) || r.dishType === 'rice'),
  eid: (r: Recipe) => (isIndian(r) || r.cuisine === 'middle_eastern') && (r.proteins.includes('mutton') || r.proteins.includes('chicken')),
  holi: (r: Recipe) => isIndian(r) && isVeg(r) && (r.mealTypes.includes('snack') || r.dishType === 'snack'),
  newYearSouthWest: (r: Recipe) => ['andhra', 'telangana', 'karnataka', 'maharashtrian', 'tamil', 'kerala'].includes(r.cuisine) && isVeg(r),
  bakrid: (r: Recipe) => r.proteins.includes('mutton') || (r.cuisine === 'kashmiri' && !isVeg(r)) || (r.proteins.includes('chicken') && r.dishType === 'rice'),
  festiveVeg: (r: Recipe) => isIndian(r) && isVeg(r) && (r.mealTypes.includes('snack') || ['curry', 'dal', 'rice'].includes(r.dishType ?? '')),
  ganesh: (r: Recipe) => isIndian(r) && isVeg(r) && (r.cuisine === 'maharashtrian' || noOnionGarlic(r)),
  onam: (r: Recipe) => isVeg(r) && ['kerala', 'tamil', 'karnataka', 'andhra', 'telangana'].includes(r.cuisine),
  satvik: (r: Recipe) => isIndian(r) && isVeg(r) && noOnionGarlic(r),
};

/** Dates checked against several published 2026–27 calendars (Dec 2026). Add the next year's dates before they run out. */
export const FESTIVALS: readonly Festival[] = [
  { id: 'christmas-2026', name: 'Christmas', date: '2026-12-25', idea: 'Soups, roasts and salads for a Christmas table', match: rules.christmas },
  { id: 'lohri-2027', name: 'Lohri', date: '2027-01-13', idea: 'Harvest flavours — sesame, jaggery, peanuts, corn and rice', match: rules.harvest },
  { id: 'pongal-2027', name: 'Pongal & Makar Sankranti', date: '2027-01-14', idea: 'Rice dishes, moong dal, sesame and jaggery', match: rules.harvest },
  { id: 'eid-fitr-2027', name: 'Eid al-Fitr', date: '2027-03-10', approximate: true, idea: 'Biryani, tikka and festive chicken and mutton dishes', match: rules.eid },
  { id: 'holi-2027', name: 'Holi', date: '2027-03-22', approximate: true, idea: 'Vegetarian snacks to share with friends and family', match: rules.holi },
  { id: 'ugadi-2027', name: 'Ugadi & Gudi Padwa', date: '2027-04-07', idea: 'Vegetarian dishes from the South and Maharashtra', match: rules.newYearSouthWest },
  { id: 'bakrid-2027', name: 'Eid al-Adha (Bakrid)', date: '2027-05-17', approximate: true, idea: 'Mutton and other festive meat dishes', match: rules.bakrid },
  { id: 'rakhi-2027', name: 'Raksha Bandhan', date: '2027-08-17', idea: 'A festive vegetarian lunch and snacks', match: rules.festiveVeg },
  { id: 'ganesh-2027', name: 'Ganesh Chaturthi', date: '2027-09-04', approximate: true, idea: 'Vegetarian, Maharashtrian and no-onion-garlic dishes', match: rules.ganesh },
  { id: 'onam-2027', name: 'Onam', date: '2027-09-12', idea: 'Vegetarian South Indian dishes for a sadya-style meal', match: rules.onam },
  { id: 'navratri-2027', name: 'Navratri', date: '2027-09-30', endDate: '2027-10-08', idea: 'Vegetarian dishes with no onion or garlic', match: rules.satvik },
  { id: 'diwali-2027', name: 'Diwali', date: '2027-10-29', idea: 'Festive vegetarian curries, rice and snacks', match: rules.festiveVeg },
  { id: 'christmas-2027', name: 'Christmas', date: '2027-12-25', idea: 'Soups, roasts and salads for a Christmas table', match: rules.christmas },
];

/** Festivals happening now or within `days` days, soonest first. */
export function upcomingFestivals(today: string, days = 60, list: readonly Festival[] = FESTIVALS): Festival[] {
  const until = addDays(today, days);
  return list.filter((f) => (f.endDate ?? f.date) >= today && f.date <= until).sort((a, b) => a.date.localeCompare(b.date));
}

const COURSE_ORDER = ['main', 'curry', 'rice', 'dal', 'soup', 'snack', 'side', 'salad', 'breakfast', 'smoothie', 'dessert'];
const courseRank = (r: Recipe) => (r.dishType ? COURSE_ORDER.indexOf(r.dishType) : COURSE_ORDER.length);

/** Recipes suggested for a festival: main dishes first. */
export const festivalRecipes = (recipes: readonly Recipe[], f: Festival) =>
  recipes.filter(f.match).sort((a, b) => courseRank(a) - courseRank(b) || a.title.localeCompare(b.title));
