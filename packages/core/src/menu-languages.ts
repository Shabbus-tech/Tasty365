import type { MealType } from './vocabulary';

/**
 * Languages for the cook's WhatsApp menu. Only the menu's own words (heading, meals,
 * "for N people") are translated; weekday names come from the device's Intl data.
 * Dish names: Devanagari languages use the recipe's Hindi title where it has one;
 * otherwise the English title is kept (most dish names are the same words anyway).
 * Translations should be checked by a native speaker before wider launch.
 */
export interface MenuLanguage {
  label: string;
  /** Name of the language in its own script, for the picker. */
  native: string;
  locale: string;
  heading: string;
  meals: Record<MealType, string>;
  forPeople: (n: number) => string;
  devanagari: boolean;
}

export const MENU_LANGUAGES = {
  en: { label: 'English', native: 'English', locale: 'en-IN', heading: 'menu', meals: { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snack' }, forPeople: (n) => `for ${n}`, devanagari: false },
  hi: { label: 'Hindi', native: 'हिन्दी', locale: 'hi-IN', heading: 'इस हफ़्ते का मेन्यू', meals: { breakfast: 'नाश्ता', lunch: 'दोपहर का खाना', dinner: 'रात का खाना', snack: 'शाम का नाश्ता' }, forPeople: (n) => `${n} लोगों के लिए`, devanagari: true },
  mr: { label: 'Marathi', native: 'मराठी', locale: 'mr-IN', heading: 'या आठवड्याचा मेनू', meals: { breakfast: 'न्याहारी', lunch: 'दुपारचे जेवण', dinner: 'रात्रीचे जेवण', snack: 'संध्याकाळचा खाऊ' }, forPeople: (n) => `${n} जणांसाठी`, devanagari: true },
  gu: { label: 'Gujarati', native: 'ગુજરાતી', locale: 'gu-IN', heading: 'આ અઠવાડિયાનું મેનુ', meals: { breakfast: 'નાસ્તો', lunch: 'બપોરનું જમવાનું', dinner: 'રાતનું જમવાનું', snack: 'સાંજનો નાસ્તો' }, forPeople: (n) => `${n} લોકો માટે`, devanagari: false },
  ta: { label: 'Tamil', native: 'தமிழ்', locale: 'ta-IN', heading: 'இந்த வார மெனு', meals: { breakfast: 'காலை உணவு', lunch: 'மதிய உணவு', dinner: 'இரவு உணவு', snack: 'சிற்றுண்டி' }, forPeople: (n) => `${n} பேருக்கு`, devanagari: false },
  te: { label: 'Telugu', native: 'తెలుగు', locale: 'te-IN', heading: 'ఈ వారం మెనూ', meals: { breakfast: 'అల్పాహారం', lunch: 'మధ్యాహ్న భోజనం', dinner: 'రాత్రి భోజనం', snack: 'చిరుతిండి' }, forPeople: (n) => `${n} మందికి`, devanagari: false },
  kn: { label: 'Kannada', native: 'ಕನ್ನಡ', locale: 'kn-IN', heading: 'ಈ ವಾರದ ಮೆನು', meals: { breakfast: 'ಬೆಳಗಿನ ತಿಂಡಿ', lunch: 'ಮಧ್ಯಾಹ್ನದ ಊಟ', dinner: 'ರಾತ್ರಿಯ ಊಟ', snack: 'ಸಂಜೆ ತಿಂಡಿ' }, forPeople: (n) => `${n} ಜನರಿಗೆ`, devanagari: false },
  ml: { label: 'Malayalam', native: 'മലയാളം', locale: 'ml-IN', heading: 'ഈ ആഴ്ചത്തെ മെനു', meals: { breakfast: 'പ്രഭാതഭക്ഷണം', lunch: 'ഉച്ചഭക്ഷണം', dinner: 'അത്താഴം', snack: 'ലഘുഭക്ഷണം' }, forPeople: (n) => `${n} പേർക്ക്`, devanagari: false },
  bn: { label: 'Bengali', native: 'বাংলা', locale: 'bn-IN', heading: 'এই সপ্তাহের মেনু', meals: { breakfast: 'জলখাবার', lunch: 'দুপুরের খাবার', dinner: 'রাতের খাবার', snack: 'বিকেলের খাবার' }, forPeople: (n) => `${n} জনের জন্য`, devanagari: false },
} as const satisfies Record<string, MenuLanguage>;

export type MenuLanguageCode = keyof typeof MENU_LANGUAGES;
export const MENU_LANGUAGE_CODES = Object.keys(MENU_LANGUAGES) as MenuLanguageCode[];
export const isMenuLanguage = (v: unknown): v is MenuLanguageCode => typeof v === 'string' && v in MENU_LANGUAGES;
