# Changelog

## Desserts

- **New category:** Desserts — a quick chip in Discover (web and phone), a "Desserts" row on the home page, and Ask understands "dessert", "sweet", "mithai" and "meetha" (not "sweet potato" or "sweet corn").
- **8 new draft recipes**, written for this app: Rice Kheer, Seviyan Kheer, Makhana Kheer with Dates, Gajar Halwa, Sooji Halwa, Mango Shrikhand (Amrakhand), Ragi Jaggery Ladoo, and Date & Nut Ladoo. Nutrition, diet, allergens and health tags are derived as usual; all are drafts until kitchen-tested and allergen-reviewed. Makhana Kheer and Date & Nut Ladoo have no added sugar (sweetened with dates). Two lower-sugar desserts followed (both ≤ 5 g sugar a serving, natural sugars included): **Strawberry Elaichi Shrikhand** (4.7 g, no added sugar) and **Cocoa Almond Coconut Bites** (4.9 g, two dates for 16 bites), so "less sugar dessert" now finds them.
- Desserts are snack-time dishes only, so the planner never generates one as a meal, and they stay out of the "Evening snacks" row.
- **Photos for 7 desserts** from Wikimedia Commons (CC BY-SA, credited on each recipe page): Rice Kheer, Seviyan Kheer, Makhana Kheer, Gajar Halwa, Sooji Halwa, Ragi Ladoo and Date & Nut Ladoo. Each photo shows that dish.
- Still "Photo coming soon": Mango Shrikhand (the only open photo is topped with tutti-frutti, which this recipe doesn't use), Strawberry Elaichi Shrikhand and Cocoa Almond Coconut Bites (no open photo of these dishes). `docs/PHOTO_GAPS.md` now lists 49 recipes.

## Food diary and "Ask" (stage 8)

- **Food diary** (Profile → Food diary, or from the planner): log what you ate by meal — a recipe from the safe recipe picker, or a short note like "2 rotis". Change servings in half steps, remove entries, move between days, and add the day's planned meals in one tap (each once). The day shows calories, protein, carbs, fat and fibre from the recipes' calculated nutrition; typed notes are kept but never counted, and estimates are marked. A "Last 7 days" table shows calories and protein per day. No calorie targets or judgements. Same on the phone app.
- **Ask** (`/ask`, linked from the home search and Discover; "Ask" on the phone's home screen): ask for a recipe in your own words — "quick vegetarian dinner under 30 minutes", "what can I make with paneer and spinach", "Kerala fish curry". It shows what it understood as chips, then answers with existing recipes only, always filtered by your (and your family's) diet and allergies. Medical, diet and weight questions get a safe reply pointing to a doctor or registered dietitian; ingredient swaps say they're not available yet rather than guessing.
- **No AI is used yet.** Ask runs on fixed rules over the recipe database (`core/assistant.ts`, `recipeDatabaseProvider`) behind an `AssistantProvider` interface. An AI provider can be added later — server-side, capped, and still checked by `checkSuitability` — once a provider and budget are chosen.
- **Health questions point somewhere useful:** Ask still gives no advice for conditions ("food for diabetes"), but now offers the same neutral "Find recipes by what's in them" links every time — High fibre, High protein, Lower sodium, Lower saturated fat, Balanced, Lower sugar, No added sugar, Lighter meals. The list never changes with the condition named, so it never implies a recipe suits one (AI_RULES §9).
- **Sugar collections** in Discover and Ask ("less sugar", "no sugar"): **Lower sugar** = up to 5 g sugar a serving, natural sugars included, from calculated nutrition (recipes with incomplete sugar data never qualify; 117 recipes today). **No added sugar** = no sugar, jaggery, honey or dates among the ingredients (318 recipes). We don't say "sugar-free": milk, fruit and vegetables have natural sugar. Sugar answers in Ask list the least sugar first.
- **Home search sends questions to Ask:** a question ("quick vegetarian dinner under 30 minutes", "what can I make with paneer") opens Ask; a few plain words ("paneer", "chicken curry") still search Discover. The rule is `searchDestination` in `core/assistant.ts` (tested).
- **Search understands questions:** typing a question into the home or Discover search ("quick vegetarian dinner under 30 minutes") used to find nothing, because no recipe contains every word. When a search alone finds nothing, Discover now reads it the way Ask does, shows what it understood and the matching recipes, with "Open in Ask". Same on the phone app.
- Privacy policy and data download include the food diary; the policy explains Ask questions aren't saved or sent to an AI service.
- **Database:** migration `20261211000000_food_diary` (apply it to the live project; see `docs/DATABASE.md`), with tests in `supabase/tests/food_diary.test.sql`.

## Profile: sections, plan details, data download, family profiles (stage 7)

- **Sections:** Account, Plan, Food preferences, Family and Your data, with quick links at the top. Preferences are grouped (Diet & allergies, Cuisines, Goals, Your kitchen) and each group's **Edit** opens that step directly.
- **Plan:** says what you have in plain words — Free (with its limits), Premium free during testing, or a paid plan with its renewal or end date — and links to the App Store or Google Play to change or cancel a store subscription.
- **Download my data:** a JSON copy of everything stored about you (profile, family, saved recipes and collections, cooking history, meal plans, grocery lists, subscription). The phone app shares it with the share sheet.
- **Family profiles:** add the people you cook for (name, diet, allergies, dislikes). Every included member's diet and allergies are hard filters, just like yours, across Discover, the planner, "What can I cook", recommendations and the recipe picker; recipe pages name who a recipe doesn't suit ("Contains Peanuts — Aarav is allergic."). Switch someone off when they're away. Their allergies are stored only after you confirm you have their permission (or are their parent or guardian).
- Notification preferences are not added: the app doesn't send notifications yet, so there would be nothing to control.
- Privacy policy updated (family members, data download). Same on the phone app.
- **Database:** migration `20261210000000_household_members` (apply it to the live project; see `docs/DATABASE.md`), with tests in `supabase/tests/household_members.test.sql`.

## Saved: search, sort, collections, recently viewed (stage 6)

- **Search and sort** saved recipes: Recently saved, A–Z, Quickest, Highest protein, Lowest calories. Search covers titles, ingredients and cuisines.
- **Collections:** make your own ("Weeknight dinners", "Tiffin ideas"), add a saved recipe to one or more from "Add to collection" under it, and rename or delete them. Deleting a collection keeps its recipes saved; unsaving a recipe takes it out of its collections. Names are unique per person (any letter case), up to 40 characters; up to 50 collections.
- **Recently viewed:** the last recipes you opened, kept only on your device (also when signed out), with a Clear button. The privacy policy now says so.
- **Recently cooked:** recipes you logged with "I cooked this" in the last 60 days.
- Same on the phone app. **Database:** migration `20261209000000_recipe_collections` (apply it to the live project; see `docs/DATABASE.md`), with tests in `supabase/tests/recipe_collections.test.sql`.

## Grocery list: amounts, bought items, empty state (stage 5)

- **Empty week:** "Your grocery list is waiting!" with a "Plan my meals" button, instead of a single line.
- **Change amounts:** tap any amount to set your own ("1 kg" instead of "4 medium"); it's marked "(edited)", saved per week, and used when sharing. Clearing it goes back to the calculated amount. Typed items can have an amount too ("Bread · 2 loaves").
- **Bought section:** ticked items move to "Bought (n)" at the bottom, and can be moved back. The count reads "X of Y bought".
- **Fix:** ticking off a planned ingredient (not a typed item) could fail on the live site with "Could not update the list": the request needed database rights the app deliberately doesn't have. It now updates the row, or adds it when there's none.
- **Fix:** in "What can I cook", tapping several ingredients quickly could drop one; each tap now builds on the previous one.
- No prices or cost estimates: we have no reliable local price data, and won't invent it.
- Same on the phone app. **Database:** migration `20261208000000_grocery_amounts` (apply it to the live project; see `docs/DATABASE.md`), with tests in `supabase/tests/grocery_amounts.test.sql`.

## Meal planner: generate, regenerate, nutrition totals (stage 4)

- **Generate my weekly plan** (empty week) fills breakfast, lunch and dinner from today to Sunday. It follows the profile: diet and allergies (hard filters), dislikes, food focus, goals, cuisines, cooking time, budget, skill and equipment. No dish appears twice in a day, repeats across the week are kept low, and recipes that **reuse fresh ingredients** already planned get a small boost (less waste, shorter grocery list).
- **Regenerate** replaces the meals from today to Sunday after asking first ("Keep my plan" / "Replace meals"). Earlier days stay. New meals are saved before old ones are removed, so a failed request never empties the week.
- **Suggest another** on each meal swaps in the next best suitable recipe in one tap; "Choose a recipe" still opens the picker.
- **Nutrition totals:** each day shows calories and protein per person, and the week shows the daily average of calories, protein, carbs, fat and fibre. Totals come only from the recipes' calculated nutrition; snacks and drinks that aren't planned aren't counted, and partial values are marked.
- Same features on the phone app. Generating stays a Premium feature (everyone has it during the testing period).
- **Sign-in fix:** signing in could occasionally land on the home page instead of the page you came from (two sign-in checks finishing at once). Only the first now navigates.
- Core: `planNutrition`, `regeneratePlan`, `suggestReplacement`, ingredient reuse in `planSuggestions`; API: `removePlanEntries`. All tested.

## Recipe page: share, print, similar recipes (stage 3)

- **Share:** opens the phone's share sheet; on computers it copies the link.
- **Print:** prints a clean page with the recipe, ingredients, method and nutrition. Navigation, buttons and suggestions are left out, and the photo is smaller.
- **You might also like:** four similar recipes, matched on the main ingredient, dish type, cuisine and meal. Suggestions never cross the veg / non-veg line (`similarRecipes` in core, tested on every recipe).
- **Add to grocery list** (ingredients section) now sends one request instead of one per ingredient, and doesn't add the same items twice.
- Recipe pages declare their canonical URL.

## Discover: sort, filter chips, load more (stage 2)

- **Sort:** A–Z, Newest (the order recipes were published), Quickest, Highest protein and Lowest calories. Kept in the URL (`?sort=`), and kept when filters are cleared. Also on the phone app (in Filters). There is no "Most popular" sort: there's no real popularity data yet, and we won't fake it (see `docs/AUDIT.md`).
- **Active filters** appear as chips under the result count; tap one to remove it.
- **Load more:** 24 recipes at a time with "Showing X of Y", instead of all 373 at once. Keyboard focus moves to the first new recipe.
- **No results** now offers a way forward: remove a filter, clear all, or "Cook with what you have".

## Recipe cards and photos (product audit, stage 1)

- **Product audit** in `docs/AUDIT.md`: what works today, what is missing against the UI/UX brief, the database changes needed later, and the order of work.
- **Recipe cards** now show cuisine and diet, total time (prep and cooking split for screen readers), calories and protein per serving, and a save heart. Photos are 4:3 on every screen, matching the photos themselves. Same details on the phone app's cards.
- **Recipes without a photo** show a calm "Photo coming soon" tile instead of a large emoji. `docs/PHOTO_GAPS.md` lists the 46 recipes still waiting for a real photo; a test keeps the list in sync.
- **Fewer requests:** sign-in state, the saved list and the user's plan are now loaded once per page and shared, not once per component. Pages with many cards previously repeated the same profile request for each one.
- Signed out, a card's heart opens sign-in.

## Jain option removed

- **Jain is gone** from sign-up and profile diet choices, the Discover filters, the Explore page, recipe labels ("Jain-friendly"), the FAQ and recipe tips.
- **Existing Jain users** are switched to Vegetarian, so they keep seeing vegetarian recipes; they can change it in their profile. Database migration `20261207000000_remove_jain_diet` (decision D34).

## 3D effects removed

- The 3D home scene, tilting cards, raised buttons and scroll-in effects are gone; the site and app are back to the calm, flat, photo-led look (decision D33).

## All recipe steps rewritten in the clear-step style

- **The 112 older recipes** now have clear steps too: every step names each ingredient that goes in, with the heat, the time and how to tell it's done. Ingredients and quantities are unchanged, so nutrition is the same.
- `step-gaps.ts` is now empty. The content test fails if any recipe's steps leave out an ingredient.

## Photos for 26 more rice dishes

- **26 more recipe photos** (openly licensed Wikimedia Commons, credited on each recipe page): Chettinad Vegetable Biryani, Curry Leaves Rice, Sambar Sadam, Malabar Mutton Biryani, Kerala Beef Biryani, Kerala Vegetable Pulao, Kerala Chicken Pulao, Donne Chicken Biryani, Karnataka Vegetable and Mutton Pulao, Capsicum Bath, Lucknowi Chicken Biryani, Mughlai Chicken and Vegetable Biryani, Soya Chunks Biryani, Shahi Pulao, Vegetable Tehri, Palak Khichdi, Chole Chawal, Kadhi Chawal, Basanti Pulao, Gobindobhog Pulao, Kolkata Egg Biryani, Bhoger Khichuri, Bengali Fish Pulao and Bengali Fried Rice.

## Photos for 25 more dishes

- **25 more recipe photos** (openly licensed Wikimedia Commons, credited on each recipe page): Mirchi ka Salan Rice, Natu Kodi Biryani, Nellore Chicken Biryani, Nimmakaya Pulihora, Pakki Mutton Biryani, Kolkata Mutton Biryani, Paneer Kofta Biryani, Pappu Charu Annam, Rasam Sadam, Pulihora, Raju Gari Kodi Pulao, Raw Jackfruit Biryani, Royyala Pulao, Chingri Pulao, Tomato Pappu Annam, Dal Chawal, Vankaya Annam, Vangi Bath, Dosakaya Pappu Rice, Tamil Nadu Chicken Biryani, Dindigul Thalappakatti Biryani, Seeraga Samba Chicken and Mutton Biryani, Dry Fruit Oats Porridge and Egg Veggie Muffins.

## Photos for 24 rice dishes

- **24 more recipe photos**, all openly licensed Wikimedia Commons photos, cropped to 800×600 and credited on each recipe page: Andhra Chicken, Mutton and Vegetable Biryani, Andhra Mutton Pulao, Andhra Tomato Rice, Avakaya Chicken Biryani, Bagara Rice, Bhuna Khichuri, Boneless Chicken Dum Biryani, Chicken Pot Biryani, Double Masala Chicken Biryani, Guntur Chicken Biryani, Gutti Vankaya Biryani, Hyderabadi Egg, Mutton Dum, Prawn and Veg Dum Biryani, Hyderabadi Zafrani Pulao, Kacchi Chicken Biryani, Kaju Biryani, Kaju Pulao, Kobbari Annam, Kodi Pulao and Kothimeera Annam.
- Dishes without a photo that clearly shows them keep the emoji picture. More photos to come.

## 8 Bengali rice dishes

- **New recipes (Bengali):** Basanti Pulao, Gobindobhog Ghee Pulao with Peas, Kolkata Egg Biryani, Bhoger Khichuri, Bhuna Khichuri, Bengali Fish Pulao (Machher Pulao), Chingri Pulao and Bengali Fried Rice.
- **New ingredient:** raisins.
- **Combined:** Basanti Pulao and Mishti Pulao are one recipe.
- **Already in the app, so not added again:** Bengali Chicken Biryani (as Kolkata Chicken Biryani) and Bengali Mutton Biryani (as Kolkata Mutton Biryani).

## 13 North Indian rice dishes

- **New recipes (North Indian):** Lucknowi Chicken Biryani, Mughlai Chicken Biryani, Mughlai Vegetable Biryani, Delhi Chicken Biryani, Soya Chunks Biryani, Shahi Pulao, Vegetable Tehri (with an Aloo Tehri tip), Matar Khichdi, Palak Khichdi, Chole Chawal, Dal Chawal and Kadhi Chawal (Punjabi kadhi pakora).
- **New recipe (Bengali):** Kolkata Mutton Biryani, with potato and egg.
- **Already in the app, so not added again:** Vegetable Dum Biryani, Awadhi/Lucknowi Mutton Biryani, Kolkata Chicken Biryani, Paneer Biryani, Mushroom Biryani, Matar (Peas) Pulao, Jeera Rice, Kashmiri Pulao, Zafrani Pulao, Moong Dal Khichdi, Rajma Chawal and Punjabi Chole Biryani.
- **Combined:** Aloo Tehri is part of Vegetable Tehri.

## 6 Karnataka rice dishes

- **New recipes (Karnataka):** Bangalore Donne Chicken Biryani, Karnataka Vegetable Pulao, Karnataka Mutton Pulao, Vangi Bath, Capsicum Bath and Avarekalu Pulao.
- **New ingredient:** avarekalu (fresh hyacinth beans).
- **Already in the app, so not added again:** Bisi Bele Bath, Puliyogare, Ghee Rice, Ven Pongal (the same dish as Khara Pongal), Chitranna (as Lemon Rice), Mavinakayi Chitranna (as Mamidikaya Pulihora), Mosaranna (as Curd Rice), Coconut Rice and Tomato Rice.
- **Combined:** Donne Chicken Biryani and Bangalore Donne Biryani are one recipe.
- **Not added yet:** Maddur Style Masala Rice (more detail needed about the dish).

## 9 Kerala rice dishes; Beef filter

- **New recipes (Kerala):**
  - Biryanis: Malabar Mutton, Kerala Prawn (Chemmeen), Kerala Egg (Mutta) and Kerala Beef. All are made Malabar-style, with ghee rice layered over a green-chilli masala.
  - Rice dishes: Kerala Vegetable Pulao and Kerala Chicken Pulao (both with coconut milk), Coconut Milk Rice, Kappa Puzhukku with Matta Rice, and Matta Rice Kanji with Cherupayar.
- **Beef is its own non-veg type** in Discover, next to Egg, Chicken, Mutton, Fish and Prawn. People who avoid beef can also list it as a disliked food to hide those dishes everywhere.
- **New ingredients:** beef and kappa (tapioca). Tapioca is a root, so it's excluded from Jain recipes.
- **Already in the app, so not added again:** Malabar Chicken Biryani (Thalassery-style; Thalassery and Kozhikode biryanis are the same dish), Kerala Fish Biryani, Neychoru (Kerala Ghee Rice) and Tomato Rice.

## 13 Tamil Nadu rice dishes

- **New recipes (Tamil Nadu):**
  - Biryanis: Tamil Nadu Chicken, Dindigul Thalappakatti, Kongunadu Chicken, Seeraga Samba Chicken, Seeraga Samba Mutton and Chettinad Vegetable. All are cooked the Tamil way, rice and masala together in one pot.
  - Rice dishes: Curry Leaves Rice, Ellu Sadam (sesame rice), Peanut Rice, Milagu Sadam (pepper rice), Sambar Sadam, Rasam Sadam and Kalkandu Sadam.
- **Already in the app, so not added again:** Ambur Biryani, Chettinad Chicken Biryani, Kuska, Lemon Rice, Tamarind Rice, Tomato Rice, Coconut Rice, Curd Rice, Pudina Rice, Coriander Rice (as Kothimeera Annam), Mango Rice (as Mamidikaya Pulihora) and Ven Pongal.
- **Combined:** Sesame Rice and Ellu Sadam are one recipe, and so are Pepper Rice and Milagu Sadam.

## 12 more biryanis and pulaos

- Added after checking a list of popular biryanis for dishes we were missing. The recipes are written by us; nothing was copied.
- **New recipes:**
  - Biryanis: Boneless Chicken Dum, Raw Jackfruit (Kathal), Chicken Pot (Kunda), White Chicken (Sofiyani), Avakaya Chicken, Paneer Kofta, Chettinad Chicken and Hariyali Veg Dum.
  - Rice dishes: Kuska, Kaju Pulao, Egg Pulao, and Tomato Coconut Pulao (no onion or garlic, so Jain-friendly).
- **New ingredients:** raw jackfruit and fresh cream.

## 14 Telangana rice dishes; phone layout fix

- **New recipes (Telangana):**
  - Biryanis: Hyderabadi Mutton Dum, Hyderabadi Veg Dum, Hyderabadi Egg, Hyderabadi Prawn, Kacchi Chicken, Pakki Mutton, Double Masala Chicken and Talawa Gosht.
  - Rice dishes: Bagara Rice (also called Bagara Khana), Hyderabadi Tahari, Mirchi Ka Salan with Rice, Khichdi with Khatta, Til Rice and Hyderabadi Zafrani Pulao.
- **Not added, because they already exist:** Hyderabadi Chicken Dum Biryani, Kheema Biryani and Jeera Rice.
- **Fix:** on phones, a long recipe name in "Today's plate" made the home page scroll sideways and pushed part of the bottom navigation off-screen. Long names now shorten with "…". A test checks that phone pages never scroll sideways.

## Cook step by step, with ingredient pictures (web and app)

- **Ingredient pictures:** every ingredient now has a picture (an emoji tile) in the ingredient list, the step chips and cooking mode. All 177 catalogue ingredients are covered, and a test keeps it that way (`ingredient-emoji.ts` in content).
- **"Cook step by step"** (renamed from "Start cooking") opens a new cooking mode:
  - **Step bar:** a segment for "Prepare to cook", one for each step and one for "All done". Segments fill in as you go, and you can tap any of them to jump there.
  - **Prepare to cook:** a servings control, the ingredients with pictures to tick off, and the equipment (stove, oven, pressure cooker and so on, with pictures).
  - **Each step:** the step text, large, with that step's ingredients and amounts beside it (or below it on phones), its equipment, and the timer.
  - **Changing steps:** the ← → keys on web, swiping left or right in the app.

## 32 Andhra rice dishes

- **New recipes (Andhra):**
  - Biryanis: Andhra Chicken, Andhra Mutton, Andhra Prawn, Vijayawada, Guntur, Nellore, Rayalaseema, Natu Kodi, Ulavacharu Chicken, Ulavacharu Mutton, Gongura Chicken, Gutti Vankaya, Aaku Kuralu, Andhra Vegetable and Kaju.
  - Pulaos: Royyala, Kodi, Raju Gari Kodi and Andhra Mutton.
  - Flavoured rice: Gongura Rice, Pulihora (tamarind), Mamidikaya Pulihora, Nimmakaya Pulihora, Kobbari Annam, Kothimeera Annam, Vankaya Annam, Dondakaya Annam, Andhra Tomato Rice and Karam Podi Annam.
  - Dal and rice: Tomato Pappu Annam, Pappu Charu Annam and Dosakaya Pappu Rice.
- Every one is written in the clear-step style: each step names its ingredients, heat, time and how to tell it's done.
- **New ingredients:** curry leaves, dry red chilli, gongura, ivy gourd, raw mango, hing, horse gram and saffron.
- **Not added, because they already exist:** Andhra Egg Biryani (the existing Egg Biryani is Andhra-style) and Paneer Biryani. Chintapandu Pulihora is the same dish as Pulihora.
- **Plural ingredient names are now recognised** ("tomatoes", "chillies"). This helps the step chips and search, and cleared 20 recipes from the step-gap list (132 → 112).

## Clearer cooking steps (web and app)

- **Every step shows exactly what goes in**: chips like "150 g Brown rice · 400 ml Water", at the servings you picked. The ingredients are worked out from the step text (`stepIngredients` in core).
- **One action per line**: steps with several sentences show each one as a separate line.
- **A clear time badge** on timed steps.
- **"Cooking words used here"**: under the method, plain-language meanings of words like simmer, tadka, sear and rest.
- Cooking mode (web and app) shows the same ingredient chips on each step.
- **Rewritten:** Chicken Burrito Bowl now has 8 short steps with heat, time and doneness cues. The style guide is in `docs/CONTENT.md`.
- **Still to rewrite:**
  - 112 older recipes have steps that don't name every ingredient (for example "add the spices"). These are listed in `step-gaps.ts` and are being rewritten.
  - A test stops new gaps from appearing.

## New brand fonts: Playfair Display and DM Sans (web and app)

- **Playfair Display 600**: the hero heading, page titles and recipe titles (recipe pages, cards, Today's plate).
- **DM Sans**: section headings (700), buttons (600), navigation (500), and body text and ingredients (400). It replaces Inter and Fraunces.
- In the app, every weight is its own font file (Android ignores `fontWeight` for custom fonts), so styles use `fonts.*` from the theme. Cooking-mode steps now use DM Sans for easier reading.

## Home page follows the time of day; category circles glide

- **Home rows are ordered by the time in India** (web and app):
  - Morning (4–11 am): *Good morning: breakfast*, *Morning smoothies*, then *For lunch* and *Quick weeknight dinners*.
  - Midday: lunch first.
  - Evening (4–7 pm): *Evening snacks* first.
  - Night: dinner first.
  - Today's plate already leads with a breakfast pick in the morning.
  - Two new rows: *For lunch* and *Evening snacks*.
- **Category circles (web)** now glide sideways as a marquee.
  - It pauses on hover or keyboard focus.
  - With "reduce motion" switched on, it becomes a normal scrollable row.
  - The app does the same (`Marquee`, built on Reanimated), and you can also swipe it either way; it loops endlessly. Touching or swiping pauses it, and it resumes 2.5 s after you let go.
  - With Reduce Motion or a screen reader on, the app shows a swipeable row instead.
- Logic is shared in `dayPart`/`indiaHour` (core) and `homeRowsFor` (content), with tests and browser tests.

## Choose several diets and focuses at sign-up; "All cuisines"

- **How do you eat?** (web and app) is now multi-select. For example, tick *Non-vegetarian* and *Vegetarian* to see both. *No preference* stands alone and clears the other choices.
- **Non-vegetarian now means meat, fish and egg dishes only.**
  - Before, it also showed every vegetarian recipe, so a non-vegetarian-only profile saw everything in Discover.
  - Users who also want veg dishes tick Vegetarian as well. The recipes shown are the union of the chosen diets.
  - Eggetarian and pescatarian still include vegetarian food.
  - Jain rules still apply when Jain is chosen together with Vegan or Vegetarian only.
  - With several diets, picks favour the stricter choices too ("Fits your vegetarian choice"), so you get a real mix.
- **What are you mainly looking for?** is now multi-select. *Lose weight* and *Gain weight* replace each other.
- **Cuisines step**: a new *All cuisines* option selects or clears every cuisine. The profile then shows "All cuisines".
- **Database**: migration `20261206000000_multi_select_diet_focus.sql` adds the `profiles.diets` and `profiles.food_focuses` arrays and copies existing answers into them.
  - `diet` and `food_focus` are kept, holding the widest diet and the first focus.
  - **Apply it in Supabase (SQL Editor)**. It also adds `food_focus` if `20261205000000_food_focus.sql` was never applied, so this one file is enough. Until then, only the widest diet and the first focus are saved.
- Decision D32.

## Main food focus at sign-up: lose weight, gain weight, eat healthy, tasty food

- **Sign-up** (the "What would you like to focus on?" step, web and app) now starts with **What are you mainly looking for?**:
  - The options are Lose weight, Gain weight, Eat healthy and Tasty food.
  - It's optional and can be changed later; the profile shows it.
  - Choosing a weight option shows a short not-medical-advice note.
- **Picks follow it**: today's plate, daily picks and the planner's *Fill empty slots* rank matching recipes first, and "Why this recipe?" explains each pick.
  - Lose weight → Lighter meals, e.g. "Lighter meal: 320 kcal, 15 g protein".
  - Gain weight → Hearty meals.
  - Eat healthy → Balanced and high-fibre recipes.
  - Tasty food → comfort favourites.
  - Safety filters (diet, allergies) still come first, and nothing is hidden.
- **Database**: migration `20261205000000_food_focus.sql` adds the nullable `profiles.food_focus` column. **Apply it in Supabase (SQL Editor) to start saving the answer.** Until then, sign-up still saves everything else.
- **Fix**: the planner's *Fill empty slots* now waits until the plan has loaded. Before, tapping it too early could show the upgrade screen to Premium users (web and app).
- Decision D31; AI_RULES §9 clarified. Tests cover the rules and check that no reason uses weight wording.

## Lighter and Hearty meal collections (+11 hearty recipes)

- **Two new collections** in Discover (Filters → Collections), as home-page rows and as category circles, on web and app:
  - **Lighter meals**: up to 400 kcal a serving, with at least 12 g protein and 4 g fibre. Side dishes are excluded. 36 recipes.
  - **Hearty meals**: at least 450 kcal a serving, with at least 15 g protein. 16 recipes.
- The rules (`isLighterMeal` and `isHeartyMeal` in `core/discover.ts`) use derived nutrition only, and their thresholds are shown on the collection chip.
- Per AI_RULES §9 they describe the food, not an outcome: no "weight loss" or "weight gain" wording (D30). A test enforces this.
- **11 new recipes** (266 in total), drafts:
  - Rajma Chawal Bowl, Paneer Paratha, Peanut Butter Banana Oat Shake, Dry Fruit Oats Porridge, Soya Chunks Pulao.
  - Chicken Tikka Rice Bowl, Tofu Peanut Noodles, Chickpea Quinoa Power Bowl.
  - Egg Kathi Roll, Chicken Kathi Roll, Keema Pav.
- Photos (Wikimedia Commons, credited) for 7 of them. Still on the emoji placeholder: Paneer Paratha, Peanut Butter Banana Oat Shake, Dry Fruit Oats Porridge, Chickpea Quinoa Power Bowl.

## Breakfasts, millet rotis, South Indian curries and more (29 recipes)

- **29 new original recipes** (255 in total), all drafts awaiting review.
- **Breakfast (6)**: Kanda Poha, Vegetable Uttapam, Instant Ragi Dosa, Methi Thepla, Ragi Porridge, Oats Idli.
- **Rotis (2)**: Bajra Roti, Missi Roti.
- **Dals and rasam (4)**: Tomato Rasam, Panchmel Dal, Vegetable Moong Dal Kootu, Dal Fry.
- **Vegetarian curries (6)**: Paneer Butter Masala (lighter, with milk instead of cream), Avial, Mor Kuzhambu, Chana Saag, Soya Chunks Curry, Sprouts Usal.
- **Non-veg curries (5)**: Chicken Chettinad, Kerala Chicken Stew, Butter Chicken (lighter), Goan Fish Curry, Kerala Egg Roast.
- **Sides (3)**: Aloo Methi, Gobi Matar, Karela Sabzi.
- **Snacks (3)**: Masala Roasted Makhana, Kala Chana Chaat, Bombay Veg Sandwich.
- **Photos for 24 of the 29**: openly licensed Wikimedia Commons photos, each credited on its recipe page. Still on the emoji placeholder: Oats Idli, Ragi Porridge, Dal Fry, Chana Saag, Karela Sabzi.
- **11 new ingredients** with USDA nutrition data: butter, fennel seeds, karela, drumstick, and the following, which use a close USDA food and are marked approximate:
  - poha (white rice)
  - ragi and bajra flour (millet flour; ragi's real calcium is much higher)
  - makhana (dried lotus seeds)
  - soya chunks (defatted soy flour)
  - kala chana (chickpeas)
  - fresh methi leaves (spinach)

## Photos for the new dals, curries, rice dishes and biryanis

- **51 more recipe photos** (221 of 226 recipes now have one), resized to 800×600:
  - 49 are openly licensed Wikimedia Commons photos, each credited on the recipe page (author, licence, source).
  - Chole Biryani and Chana Pulao use the brand's own photos.
- Each photo was checked against its dish. One with egg on a biryani made without egg was swapped out.
- Still on the emoji placeholder (no suitable open photo found): Yellow Moong Dal, Vegetable Paella-Style Rice, Egg & Veggie Muffins, Date-Almond Smoothie, Apple-Cinnamon Oat Smoothie.

## Biryani collection and an own photo

- **10 new biryanis** (226 recipes, 13 biryanis in total), all drafts:
  - Lucknowi Mutton, Keema, Kolkata Chicken (with potato and egg), Malabar Chicken, Ambur Chicken.
  - Prawn, Fish, Paneer, Mushroom and Chole.
- **Lemony Orzo Vegetable Soup** now uses the brand's own photo.

## Everyday Indian dishes and a rice collection (43 recipes)

- **43 new original recipes** (216 in total), all drafts awaiting review.
- **Dals (5)**: Dal Makhani (lighter, with milk instead of cream), Chana Dal Tadka, Yellow Moong Dal, Gujarati Khatti Meethi Dal, Kerala Parippu Curry.
- **Curries (6)**: Palak Paneer, Matar Paneer, Kadai Paneer, Dum Aloo, Mixed Vegetable Curry, Tofu Tikka Masala.
- **Rice (24; 30 rice dishes in all)**:
  - South Indian: Lemon, Tomato, Coconut, Puliyogare (tamarind), Ven Pongal, Bisi Bele Bath, Kerala Ghee Rice.
  - Pulaos and biryanis: Vegetable, Matar, Pudina, Paneer, Chana, Mushroom and Kashmiri pulao; Vegetable Biryani, Egg Biryani, Chicken Pulao, Prawn Pulao.
  - International: Mexican Rice and Beans, Thai Pineapple Fried Rice, Vegetable Bibimbap Bowl, Mushroom Risotto, Vegetable Paella-Style Rice, Teriyaki Tofu Rice Bowl.
- **Snacks (4)**: Masala Corn Chaat, Masala Roasted Chickpeas, Vegetable Cutlets, Paneer Tikka.
- **Sides (4)**: Cucumber Raita, Jeera Aloo, Beans Poriyal, Cabbage Thoran.
- **2 new ingredients**:
  - Whole black urad uses the USDA record for urad dal (same pulse).
  - Chana dal has no USDA entry, so it uses dry chickpeas and is marked approximate.
- No photos yet for these recipes; they show the emoji placeholder.

## More recipe photos

- **8 new credited Wikimedia Commons photos**:
  - Breakfasts: Rava Appe, Anda Paratha (Mughlai paratha) and Masala Dalia (broken-wheat upma).
  - Smoothies: Chocolate Peanut Butter, Watermelon Mint, Pomegranate Berry, Tofu Berry Protein and Pumpkin Spice.
- **Still without a photo**: Egg Veggie Muffins, Date and Almond Smoothie and Apple Cinnamon Oat Smoothie. No freely licensed photo matched them closely enough, so they keep the emoji placeholder.

## New look: stage 2 (remaining web pages and the phone app)

- **Phone app redesign** to match the website (decision D29):
  - Fraunces serif headings, loaded with the splash screen. If the font fails to load, the system font is used.
  - Pill buttons, soft cream panels instead of bordered cards, borderless chips and quieter headers.
- **Home (app)**:
  - Serif hero and a search pill.
  - Round category photos and the restyled Today's plate.
  - The same sideways-scrolling recipe rows as the website, with "See all" links into Discover.
  - A photo Meal planner feature, plus shortcuts to What can I cook and Festivals & seasons.
- **Discover (app)**:
  - A two-column photo grid.
  - Quick chips for diet, Jain and the dish collections (Salads, Soups, Smoothies, Breakfast dishes, Curries, Dals, Rice).
  - Meal, time, collections and health goals behind a **Filters** button.
  - Filters are kept in the screen's route, so Home links open the matching view.
- **Recipe screen (app)**:
  - Larger rounded photo and an editorial title.
  - Facts row (time, serves, calories), ingredients as a ruled list and serif step numbers.
- **Other app screens**: planner, grocery, profile, journey, seasonal, Premium, onboarding, cooking mode and Add a meal pick up the cream panels, pill inputs and serif titles.
- **Website, remaining pages**:
  - **Planner**: each day is a full-width row with photo thumbnails.
  - **Grocery, profile, journey, saved, seasonal and cook-with-what-you-have** get the cream panels and denser photo grids.
- **Shared code**: the home rows and category shortcuts now live in `@tasty365/content` (`HOME_ROWS`, `BROWSE_CATEGORIES`, `pickRecipes`), so web and app always show the same ones. They are covered by tests that check each category photo matches its filter.
- **Dependency**: `@expo-google-fonts/fraunces` (mobile). Being a font, it needs a new app build rather than an over-the-air update.

## New look: web redesign (stage 1)

- **Calmer, photo-led design** (decision D29). Warm near-black text on white with soft warm greys; the royal blue and amber of the logo are now small accents. Serif headings (Fraunces) with Inter body text, pill-shaped buttons and borderless photo cards.
- **Header**: slimmer, text navigation with an underline for the current page and a single Sign in / Profile button. The phone tab bar is quieter, with no coloured pill.
- **Home**: large editorial heading and search, round category photos (now including Smoothies), a cleaner Today's plate, and rows that scroll sideways (Quick weeknight dinners, High in protein, Good morning, Smoothies, Bowls of comfort). There is also a full-width Meal planner feature. The blue band and the banner carousels are gone.
- **Discover**: one row of quick chips (diet, Jain and dish types including Smoothies). Meal, time, collections, health goals, cuisine and difficulty move into a **Filters** panel, which opens automatically when one of them is active. The grid is denser and photo-first, with 2 columns on phones and 4 on desktop.
- **Recipe page**: editorial title block next to the photo (photo first on phones), a quiet facts row, ingredients as a clean list, large serif step numbers, and soft panels for balance, nutrition and allergens.
- Other pages pick up the new colours, corners, buttons and serif titles automatically. Planner, grocery, profile and onboarding get a closer pass in the next stage, along with the phone app.

## Smoothie collection (20 recipes)

- **New "Smoothies" dish type**: in Discover (`?type=smoothie`), as an Explore tile and as a chip in the app's Discover screen. Summer now also suggests smoothies and lists mango and watermelon as seasonal produce.
- **20 original smoothie recipes** (173 recipes in total), all drafts:
  - Mango Lassi, Banana Oat, Mixed Berry Curd, Green Spinach Pineapple, Strawberry Banana, Chocolate Peanut Butter, Papaya Orange Ginger.
  - Date and Almond, Beetroot Berry, Carrot Orange Ginger, Watermelon Mint, Avocado Cocoa, Apple Cinnamon Oat, Mango Coconut.
  - Kiwi Cucumber Green, Blueberry Oat, Pineapple Turmeric, Pomegranate Strawberry, Tofu Berry Protein and Pumpkin Spice.
- **Photos**: 13 smoothies have credited Wikimedia Commons photos. Chocolate Peanut Butter, Date and Almond, Watermelon Mint, Apple Cinnamon Oat, Pomegranate Strawberry, Tofu Berry Protein and Pumpkin Spice have none yet.
- No added refined sugar: sweetness comes from fruit and dates, with honey optional in two recipes. 11 are vegan.
- **10 new ingredients** from USDA SR Legacy: mango, strawberries, blueberries, dates, almonds, cocoa powder, kiwi, watermelon, cardamom and flax seeds.
- Recipes were written for this app; nothing was copied from third-party recipe sites.

## Breakfast collection (22 recipes)

- **22 new original breakfast recipes** (153 recipes in total), all drafts awaiting review:
  - Indian: Idli, Dosa with Coconut Chutney, Rava Idli, Khaman Dhokla, Vermicelli Upma, Aloo Paratha, Palak Paratha, Sabudana Khichdi, Pesarattu, Rava Appe, Thalipeeth, Anda Paratha, Masala Dalia.
  - International: Chia Pudding, Breakfast Burrito, French Toast, Peanut Butter Banana Toast, Tofu Scramble, Chickpea Avocado Toast, Sweet Potato Hash, Apple Cinnamon Baked Oats, Egg Veggie Muffins.
- **9 new ingredients** from USDA SR Legacy: urad dal, green moong, sabudana, jowar flour, vermicelli, fresh coconut, peanut butter, baking soda and cinnamon.
- Nutrition, diet, allergens and Jain suitability are derived as usual. Several of the new recipes are Jain-friendly.
- **Photos**: 18 recipes have credited Wikimedia Commons photos. Rava Appe, Anda Paratha, Masala Dalia and Egg Veggie Muffins have no suitable freely licensed photo yet.
- Recipes were written for this app; nothing was copied from third-party recipe sites.

## Fix: users with allergies saw no recipes

- **Bug**: anyone who ticked an allergy (or typed a custom one) saw no recipes, because none of the 131 recipes has had its allergen information checked by the team yet and unchecked recipes were hidden from allergy users.
- **Fix (founder decision)**: recipes containing the user's allergens are still never shown (allergens derived from ingredients; custom allergies matched to ingredient names). Unchecked recipes are now shown with a clear warning on the recipe page and a note above Discover lists (web and app). Spec D9, AI rule 6 and the FAQ updated.
- Regression test: every diet with any single allergy, or a custom allergy, still gets plenty of recipes.

## Cook's menu in Indian languages, festivals & seasons, and the app catches up (brief step 3)

- **Cook's menu in 9 languages** (planner → Share with your cook, web and app): English, Hindi, Marathi, Gujarati, Tamil, Telugu, Kannada, Malayalam, Bengali. Meal names, heading and "for N people" are translated; weekday names come from the device; dish names use the Hindi title in Hindi and Marathi where we have one, otherwise English. Message preview on web; the choice is remembered on that device. Labels in `core/menu-languages.ts` — **should be checked by native speakers**.
- **Festivals & seasons** (`/seasonal`, home strip, app screen): what's in season now (the four Indian seasons, with a produce list per season) and recipes using it; upcoming festivals in the next 120 days with suggested recipes. Suggestions are derived from recipe facts (cuisine, diet, ingredients, dish type) — e.g. Navratri = vegetarian with no onion or garlic. Festival dates for Dec 2026 – Dec 2027 checked against several published calendars; lunar festivals are shown as "around". Diet and allergy filters apply. No festival sweets in the catalogue yet. Logic in `core/seasons.ts`, tested. **Add 2028 dates before December 2027.**
- **App catch-up**: Today's plate on the home screen (hero recipe, Why this recipe?, Start cooking / View recipe / Something else, two alternatives); Add to planner and I cooked this on recipe screens; What can I cook? with time and meal filters; shortcuts to What can I cook? and Festivals & seasons on the home screen.

## My 365 Journey, swap and move in the planner, filters in "What can I cook?" (brief step 2)

- **My 365 Journey** (`/journey` on web, Profile → My 365 Journey in the app): meals logged this year towards 365, current and best cooking streak, different recipes cooked, vegetables and fruit used, share of meat-free meals, average Balance score, cuisines explored, a 12-week cooking calendar, 8 milestones with progress (First dish → 365 club) and recently cooked meals. Built only from what the user logs with "I cooked this" — nothing estimated. Logic in `core/journey.ts` (`journeySummary`, `streaks`), tested. Linked after "I cooked this" on the recipe page and in cooking mode.
- **Planner**: **Swap** a planned meal for another recipe (keeps the day, meal and servings) and **Move** it to another day or meal (web and app). Done as add-then-remove (`replacePlanEntry` in the api package), so free-plan limits and duplicate rules still apply and the old meal stays if the new slot is refused. No database change.
- **What can I cook?**: **Ready in** (20 / 30 / 45 min or less) and **Meal** filters, kept in the URL (`time`, `meal`). Web only — the app doesn't have "What can I cook?" yet.

## Today's plate, planner shortcuts, skip onboarding, smart collections (brief step 1)

- **Today's plate** (home): one hero recipe — photo, diet/Jain/health chips, time, servings, difficulty, calories, protein, Balance score — with **"Why this recipe?"** (from the recommender's reasons) and Start cooking / View recipe / Something else; two alternatives below. Breakfast leads before 11 am India time; non-veg leads for non-vegetarian and pescatarian profiles (`plateOrder` in core).
- **Recipe page**: **Add to planner** (pick a day in the next week and a meal; uses household servings) and **I cooked this** (logs to cooking history).
- **Onboarding**: **Skip for now** keeps the answers given so far (allergies only with consent) and goes home; optional **cuisines you'd rather skip** — avoided cuisines are ranked lower in picks. Shown and editable on the profile (web and app). Needs migration `20261204000000_avoid_cuisines.sql`.
- **Discover**: smart collections — Quick & easy, One-pot, Budget-friendly, Beginner, Meal prep, Tiffin — and a **Difficulty** filter (web and app; collections also on Explore). Rules in `core/discover.ts`, tested.

## Richer nutrition and cooking tools (inspired by best-in-class recipe apps)

- **All nutrients**: 21 more per serving from USDA — cholesterol, fat breakdown, potassium, calcium, iron, magnesium, phosphorus, zinc, vitamins A, C, D, E, K and B-vitamins — with **% Daily Value** (US FDA, 2,000 kcal reference). "≥" marks values where an ingredient has no data.
- **Balance score (1–10)**: a published nutrient-density score per 500 kcal — credit for protein, fibre, potassium, magnesium, iron, calcium, vitamins A and C and folate; penalty for saturated fat, sodium and *added* sugar (natural sugars aren't penalised). Green "Helps balance" and red "Worth limiting" bars, with "How is this calculated?". Not a health rating for individuals.
- **Recipe page**: units toggle (cups & spoons / grams), **Add to grocery list** (this week, skips water and garnishes), sticky Save / Start cooking bar on phones.
- **Cooking mode**: timers for timed steps (pause/resume/reset, beep and vibration).
- **What can I cook?** (`/what-can-i-cook`): pick ingredients; recipes ranked by how many main ingredients you have (salt, spices and oil assumed), with diet and allergy filters.
- **Explore categories** (`/explore`): photo tiles with counts by collection, meal, diet, health goal, time and cuisine.
- Dish types added to 15 older recipes. Shared logic in core (`balance.ts`, `cook-with.ts`, `formatMetric`), tested; e2e for every feature.

## Footer, About, FAQ and Contact

- **Footer** on every web page: logo and positioning, Explore / Tasty365 / Legal links, "© YEAR Tasty365. All rights reserved." (year fixed at build time) and a short guidance note.
- New pages: **About us**, **FAQ** (10 questions incl. nutrition, allergies, free testing period, photos) and **Contact us** with a simple form (name, email, topic, message; spam honeypot). Messages go to the new `contact_messages` table — anyone can send, nobody can read via the API; read them in Supabase → Table editor (migration `20261203000000_contact_messages.sql`).
- Privacy policy: contact link and what the contact form collects. Bigger header logo; the extra logo next to the home greeting was removed.

## New home page look and the exact logo

- **Logo**: the header shows the brand logo exactly as designed (bowl above the "Tasty365" lettering; tagline omitted at header size); the home page shows the full logo with tagline on wide screens. Generated by `scripts/build-brand-assets.py`.
- **Home page (web)** redesigned in the logo colours: search bar; swipeable banners on a curved royal-blue band; round photo category shortcuts (Salads, Soups, Breakfast, Dal, Curries, Rice, Snacks, Chicken, Fish, Vegan); "Recommended for you" as amber cards with a round dish photo, heart to save, time and kcal; healthy shortcuts; "In the spotlight" banners.
- Mobile web bottom bar: the active tab sits in an amber pill.

## More soups for every diet, a Vegan filter, and the logo lettering

- **15 soups** beyond vegan: vegetarian (Palak Paneer, Tomato & Cheddar, Dahi Shorba, Broccoli Cheddar), chicken (Sweet Corn, Manchow, Lemon Coriander, Thai Coconut, Kanji), fish & prawn (Kerala Fish Pepper, Prawn Tom Yum, Light Seafood Chowder), egg (Egg Drop, Egg Lemon Rice) and mutton (Mutton Vegetable). 131 recipes; 48 soups. Credited Wikimedia Commons photos.
- New ingredients: cheddar, cornflour, lemongrass.
- **Vegan filter** on Discover (web `?diet=vegan`, mobile chip): only recipes with no animal products; "Veg" still includes vegetarian.
- **Logo**: the header (web) and Home (mobile) now use the logo's own "Tasty365" lettering instead of typed text.

## Vegan soups from the Tasty365 cookbook (116 recipes)

- **28 vegan soups** added from the *Tasty365 Vegan Soup Cookbook* (the cookbook's Roasted Pumpkin Soup and Minestrone already existed). Quantities were written for 2 servings; nutrition, allergens and tags are calculated by the app (the cookbook's nutrition figures were placeholders and were not used). "Stock" is water plus measured salt, with a tip to use low-salt stock.
- **17 new USDA ingredients** (leek, kale, butternut squash, bok choy, French beans, tofu, miso, rice noodles, white beans, plant milk, thyme, rosemary, sage, dill, nutmeg, Thai curry paste (approximate), orzo).
- **Cookbook photos** for 29 soups (incl. existing pumpkin soup and minestrone), credited "Photo: Tasty365". The cookbook's photos are one page late from soup 21 onwards; they were re-matched. Lemony Orzo has no cookbook photo and keeps its emoji. The photos are small (324×162) and should be replaced by the originals when available.

## Onboarding improvements and deeper personalisation

- **Onboarding (web + mobile, also used to edit preferences from Profile)**: clearer diet descriptions; allergy step with new wording, **mustard** added, custom allergies as removable chips, and an allergy disclaimer; cuisines grouped (Indian / International) with search and "Explore more cuisines", 10 new cuisines (Goan, Kashmiri, Assamese, Odisha, Chinese, Japanese, Thai, Korean, French, Greek; Tamil → Tamil Nadu); goals step renamed "What would you like to focus on?" with descriptions and 3 new goals (more fibre, reduce added sugar, weight management); kitchen step with clearer questions, disliked ingredients as chips with quick-add suggestions, and new optional **cooking skill, kitchen equipment and spice level**.
- **Progress is kept**: web keeps the unfinished draft and step in the browser (survives refresh); both apps also save progress to the profile after each step.
- **Personalisation** (deterministic recommender `rec-v1`, priority order): allergies and diet are hard filters → dislikes → goals → cuisines (a preference, never a filter) → equipment → skill → time → budget; spice level adds tips. Custom allergies and dislikes are matched to ingredients by whole word, Hindi name and aliases (brinjal → eggplant, coconut → coconut milk/oil…). New derived recipe facts: equipment (essential vs. optional alternatives), vegetable count, added sugar, chilli ingredients.
- **Recipe pages**: equipment line; notes for missing equipment, beginner tips, spice tips, disliked ingredients and the allergy disclaimer; ingredient quantities start at the user's household size; nutrition labelled "estimated".
- **Database**: migration `20261202000000_onboarding_preferences.sql` (new optional columns `cooking_skill`, `kitchen_equipment`, `spice_level`; extended cuisine/goal/allergy lists). Backward compatible.
- Tests: core (matching, scoring, warnings, profile mapping), content (mustard, equipment, aliases), SQL (new columns and values), e2e (full new onboarding incl. refresh, profile and recipe notes).

## Free testing period and honest prices

- **Everything free while testing**: new `app_settings` table (migration `20261201000000_free_testing_period.sql`, readable by everyone, changeable only from the dashboard). While `everyone_premium` is on, `is_premium()` is true for every user, so the database lifts the 10-save and plan-ahead limits; web and mobile read the same flag and unlock every feature, even signed out. Premium page and profile say "free during testing". Switch off at launch: `update public.app_settings set everyone_premium = false;`
- **Prices**: upgrade prompts show "₹99/month or ₹799/year"; plan cards say how longer plans are billed ("₹67/month, billed yearly").
- Tests: SQL (limits lifted when on, restored when off, users can't change the flag), API (errors count as off), e2e.

## 25 non-veg recipes (88 total), all with photos

- **Mutton**: Home-Style Mutton Curry, Keema Matar, Chettinad Mutton Pepper Fry, Mutton Shorba, Kashmiri Rogan Josh.
- **Fish**: Bengali Machher Jhol, Konkan Surmai Curry, Kerala Fish Fry, Lemon Garlic Baked Fish, Sheet-Pan Salmon & Vegetables, Tuna & Chickpea Salad, Fish Tikka.
- **Chicken**: Oven Tandoori Chicken, Palak Chicken, Chicken & Vegetable Soup, Chicken Shawarma Bowl, Chicken Fajita Wraps, Hyderabadi Chicken Biryani, Lemon Pepper Chicken.
- **Egg**: Anda Curry, Spinach & Mushroom Frittata, Egg Fried Rice.
- **Prawn**: Garlic Chilli Prawns, Chingri Malai Curry, Prawn & Vegetable Stir-Fry.
- New USDA ingredients: mutton (goat), rohu (carp reference, shown as approximate), surmai (king mackerel), salmon, tilapia, canned tuna, whole-wheat tortilla. The Mutton filter is now active. All drafts.

## Non-veg types on Discover

- Choosing **Non-veg** on Discover (web and mobile) shows **Egg, Chicken, Mutton, Fish, Prawn**. The group is derived from ingredients (`protein` in `ingredients.json`), never typed per recipe; tests require every egg, meat, fish and shellfish ingredient to declare its group.
- Groups without recipes yet (currently Mutton) are shown as "soon" instead of an empty list. Web keeps the choice in the URL (`?diet=non_veg&meat=chicken`).

## Real recipe photos

- All recipes now show **real food photos** from Wikimedia Commons instead of emoji, on web and mobile. Only licences that allow commercial use are accepted (CC0, public domain, CC BY, CC BY-SA); each recipe page credits the photographer and licence with links, and labels the photo as illustrative.
- Photos are cropped to 800×600, stripped of metadata and served by the website (`apps/web/public/recipe-photos`); the mobile app loads them from there (cached), with the emoji as placeholder while loading, offline, or when a recipe has no photo yet.
- Credits live in `packages/content/data/photos.json`; tests check every photo's file, licence (no NC/ND), author and source, and that no email addresses are published.
- Recipe pages include the photo in search-engine data and link previews.

## 27 more recipes (63 total) and a Soups collection

- **Breakfast**: Banana Chia Overnight Oats, Masala Vegetable Omelette, Banana Oat Pancakes, Shakshuka, Avocado & Egg Toast, Curd & Fruit Parfait.
- **Indian**: Palak Dal, Bhindi Masala, Baingan Bharta, Vegetable Moong Dal Khichdi, Vegetable Sambar, Grilled Chicken Tikka, Konkan Prawn Masala, Paneer Bhurji, Lauki Tamatar Sabzi (Jain-friendly), Whole-Wheat Roti (Jain-friendly), Mushroom Matar, Shakarkandi Chaat, Masala Peanut Chaat.
- **International**: Chicken & Broccoli Stir-Fry, Hummus with Veggie Sticks, Minestrone, Lemony Red Lentil Soup, Whole-Wheat Tomato Basil Pasta, Chicken Burrito Bowl, Roasted Pumpkin Soup, Brown Rice Veg Fried Rice.
- **13 new USDA ingredients** (110 total): okra, eggplant, broccoli, mushrooms (not Jain), sweet potato (not Jain), pumpkin, bottle gourd, chia, tahini (sesame), atta and whole-wheat pasta (gluten), brown rice, paprika.
- New dish type **soup**; Discover gets a "Soups" chip next to "Salads" (web and mobile).
- All new recipes are drafts (not yet kitchen-tested or allergen-reviewed).

## Salads and international recipes

- **20 new salads** (21 with Moong Sprouts Salad) across Indian, Mediterranean, Middle Eastern, Italian, Mexican, Asian, American and Continental cuisines: Protein Power, Mediterranean Chickpea, Grilled Chicken, Quinoa, Green Goodness (renamed from "Detox" — no health claims), Fresh Fruit, Paneer Tikka, Avocado, Keto Egg & Avocado, Lighter Caesar, Greek, Garden, Russian, Creamy Coleslaw, Fattoush, Tabbouleh, Caprese, Mexican Bean & Corn, Asian Sesame, Waldorf. All drafts (not yet kitchen-tested or allergen-reviewed).
- **45 new ingredients** mapped to USDA (97 total); honey handled as not vegan and not Jain; paneer marked approximate (queso fresco reference) and shown as such; sumac is an optional no-data garnish.
- **Vocabulary**: international cuisines (migration 5 updates the profile constraint), dish types; Discover gets a "Salads" filter (`?type=salad`), Home a "Diet & healthy salads" link.
- **Tests**: titles can't claim more than the numbers show (Protein ⇒ high-protein, Keto ⇒ ≤ 10 g net carbs), no detox/cure/weight-loss wording, curd-dressed classics are vegetarian, approximation flags; e2e for the salads collection.

## Phase 6 — Premium

- **core** `premium.ts`: plans (₹99 / ₹249 / ₹799), free limits, feature gates, per-month value and savings, paywall headlines.
- **Database** (migration 4): `subscriptions` (read-own, server-written), `subscription_events` (audit), `is_premium()`, `apply_revenuecat_event()` (idempotent, ignores stale/out-of-order and unknown users), free-plan limits as RLS policies on saved recipes (10) and plan dates (today + 2, India time), `premium_waitlist`. SQL tests for every rule; sync test that limits match the app.
- **api**: entitlement (mirrors `is_premium`), waitlist, limit-aware errors, `handleRevenueCatWebhook` (shared-secret auth, retries on failure).
- **Web**: `/premium` (plans, comparison, waitlist / Premium status), paywall dialog; gates on the 11th save, planning beyond the window, "Fill empty slots" and nutrition filters; plan card in Profile; `/api/webhooks/revenuecat`. Fixed another Discover filter race (pending URL tracked in memory).
- **Mobile**: Premium screen (paywall/waitlist), same gates, plan card in Profile.
- **Store prep**: `docs/STORE_LISTING.md` (listing copy, keywords, data-safety and App Privacy answers, checklist); app version 1.0.0, no-encryption declaration, no extra Android permissions.

## Logo in the apps

- Original logo files moved to `docs/brand/`; `scripts/build-brand-assets.py` extracts the bowl artwork (removing the baked-in tile and shadow), makes the background transparent while keeping the white smile, and generates every size.
- Web: bowl icon + two-colour wordmark in the header, full logo on the sign-in page, new favicon / app icon / Apple touch icon, logo as the social-share preview image.
- Mobile: new iOS and Android icons (adaptive foreground/background and monochrome themed icon), splash screen, bowl icon on Home, full logo on the sign-in screen. Removed the Expo template icon.

## Logo colours and tagline

- Palette updated to the Tasty365 logo: royal blue primary, amber→orange accent, leaf green; contrast tests cover the new pairs (leaf green darkened to pass with white text).
- Header wordmark "Tasty" (blue) + "365" (amber→orange); orange touches on daily-pick labels, the planner's "Today" badge and the Home heading.
- Tagline is now "Healthy Choices, Delicious Days." (page titles, app).
- Logo image not yet in the apps: the file needs to be added to the repository (see ROADMAP owner tasks).

## Google sign-in and a clearer sign-in experience

- **"Continue with Google"** on web (redirect) and mobile (in-app browser session, PKCE). Shown only when Google is enabled in Supabase (`getEnabledProviders` reads public auth settings), so users never see a broken button. Setup steps in `supabase/README.md`.
- Single entry point: **"Sign in or create an account"**, **"Continue with email"**; new accounts go to onboarding with a **"Welcome to Tasty365!"** banner; returning users see **"Welcome back, <name>"** on Home. Optional first-name field in onboarding; name shown in Profile.
- **Analytics events** `sign_up_completed` / `sign_in_completed` (with method) and `onboarding_completed`, queued for a future provider (no provider connected yet).
- Fixed a race on Discover where quick taps and typing could overwrite each other's filters.
- Privacy policy mentions data received from Google.

## Sign-in polish (after Phase 5)

- Navigation shows **Sign in** when signed out and **Profile** when signed in (web top bar and phone tab bar, mobile tab bar).
- Sign-in screen leads with the email link; the code is optional; the waiting tab continues by itself when the link is opened in another tab; "Send again" with a 60-second cooldown.
- **Error messages reviewed**: each Supabase auth error code has its own message (per-address 60-second cooldown with the exact wait, hourly email limit, device rate limit, address not authorised during testing, invalid email, sign-ups or email sign-in disabled, wrong/expired code, network, server errors). Requesting a second link within 60 seconds now shows "Check your email" with the countdown instead of an error. Data errors distinguish expired sessions and connection problems. Messages never reveal whether an email address has an account.

## Phase 5 — Personal recommendations

- **core** `recommend.ts` (rec-v1): explainable scoring from profile (cuisines, goals → health tags, cooking time, budget, disliked ingredients), saved recipes, ratings, recency of cooking and nearby plans; safety filter first. `personalPicks`, `resolvePicks`/`refreshPick` (picks pinned per day; "show me something else" cycles through every option; unsafe pins dropped), `planSuggestions` (personalised fill with week-level variety).
- **api**: `listCookedHistory`, `loadRecommendationInputs`.
- **Web**: personal picks on Home with "Why: …" reasons and an "Other" button, pinned in the browser; generic picks plus a nudge for visitors; planner fill personalised. Fixed: reading the date during prerender (Next.js 16).
- **Mobile**: same behaviour, pinned with AsyncStorage; planner fill personalised.
- Tests: 17 new core tests, 2 on real recipes, 2 api, 3 e2e (20 total).

## Phase 4 — Meal planner and grocery list

- **core**: Monday-start weeks in India time, plan entry validation, grocery list builder (scales to planned servings, combines across recipes, rounds whole pieces up, converts mixed units to grams and large spoon totals to tbsp/cups/grams, groups by aisle with pantry last), WhatsApp share text for the menu (Hindi names, servings) and the list (unticked only), "fill empty slots" from daily picks (safe recipes only, no same-day repeats).
- **Ingredient catalogue**: shop aisle per ingredient.
- **Database** (migration 3): `meal_plan_entries` and `grocery_items` with owner-only RLS, column-level grants, Monday-only weeks, key/label constraints; tests. Vocabulary sync test covers meal types.
- **api**: plan list/add/servings/remove; grocery ticks and custom items.
- **Web**: `/planner` week view with recipe picker (safe recipes only), servings, remove, warnings for meals that no longer fit, fill empty slots, share with cook; `/grocery` by aisle with ticks, progress, custom items, share. 5 new e2e tests (17 total).
- **Mobile**: Planner tab (day chips, meal sections, add-meal picker, servings, fill, share sheet) and Grocery tab (aisles, ticks, custom items, share).

## Sign-in by email link (between Phase 3 and 4)

- Sign-in now also works by tapping the link in Supabase's default email, so testing doesn't need custom SMTP or a domain. Web: `/auth/callback`; mobile: `tasty365://auth/callback` deep link with PKCE (`completeEmailLink`). Friendly errors for links opened on another device or expired links.
- e2e: 3 new tests (link sign-in, wrong browser, expired link).
- `supabase/README.md`: redirect URLs to allow-list; email template steps moved to "after SMTP".

## Phase 3 — Recipe library and nutrition

- **Nutrition engine** (`@tasty365/core`): unit conversion (g, ml, tsp, tbsp, cup, katori, piece, pinch) using ingredient-specific USDA portion weights; per-serving totals; "partial data" flags; health tags from published thresholds; quantity scaling and kitchen-fraction formatting. Hand-calculated reference test.
- **Ingredient catalogue** (51 ingredients) mapped to USDA FoodData Central SR Legacy records, with allergen, animal-source and Jain flags; `scripts/build-ingredient-data.py` regenerates the data from USDA's public-domain CSVs.
- **16 draft recipes** across 8 regional cuisines (veg, egg, fish, chicken). Diet, allergens, Jain suitability, nutrition and health tags are derived automatically; all are marked not yet kitchen-tested or allergen-reviewed.
- **Discovery** (`core`): search (English and Hindi names, ingredients), filters, deterministic daily veg/non-veg/breakfast picks in India time, always filtered through the safety check; shared personal warnings (diet, allergies, custom allergies, dislikes).
- **Database**: `saved_recipes` and `cooked_log` (North Star) with RLS; tests.
- **Web**: real daily picks on Home; Discover with URL-synced filters; static recipe pages with servings scaler, nutrition panel, allergen panel, personal warnings, schema.org Recipe data; cooking mode (wake lock, "I cooked this" with rating); Saved page; sitemap and robots.
- **Mobile**: Home picks, Discover with search and filters, recipe screen, full-screen cooking mode (screen kept awake), Saved.
- **Playwright e2e suite** committed (9 tests, simulated Supabase) and added to CI.

## Phase 2 — Accounts and onboarding

- **Rebrand to white and royal blue** (primary `#2448C4`, secondary `#4169E1`); all text colours pass WCAG AA (contrast tests extended).
- **Database** (`supabase/migrations`): `profiles` (auto-created on sign-up), `user_roles`, `has_role()`, `delete_my_account()`. RLS owner-only access; column-level update grants; CHECK constraints mirror the app vocabularies; allergy data requires a consent timestamp (DPDP).
- **Database tests** (`pnpm test:db`): migrations + RLS verified on a real PostgreSQL with a Supabase auth stand-in. Caught and fixed two permission bugs (default grants allowing DELETE; column revoke ineffective under a table grant).
- **@tasty365/core**: profile schema (zod), onboarding steps, labels, row mapping, consent handling; custom allergies now also trigger fail-closed filtering; test that app vocabularies match database constraints.
- **@tasty365/api** (new): Supabase config, email-code sign-in, sign-out, profile load/save, account deletion, friendly error messages.
- **Web**: `/login` (email → code), 5-step `/onboarding` (also used to edit), `/profile` with preferences, sign-out and typed-confirmation account deletion; draft privacy policy and terms; fixed a stale-state redirect caused by Next.js keeping hidden pages mounted.
- **Mobile**: account context, sign-in modal, onboarding screen, profile tab with preferences, sign-out and account deletion; session stored on device and refreshed only in the foreground.
- **CI**: database tests added; GitHub Actions updated off deprecated Node 20.

## Phase 1 — Foundation

- pnpm + Turborepo monorepo with `apps/web` (Next.js 16), `apps/mobile` (Expo SDK 58), `packages/core`, `packages/design`.
- Design tokens from the blueprint palette, shared by web (CSS variables + Tailwind) and mobile; WCAG AA contrast tests.
- `@tasty365/core`: brand config, diet/allergen/cuisine/meal/goal vocabularies (adds Jain, eggetarian, sesame), `checkSuitability` diet + allergy filter that fails closed on unreviewed allergens, shared navigation.
- Web: responsive shell (desktop top nav, phone bottom tabs), home layout with veg/non-veg pick cards, placeholder pages for all sections plus privacy and terms.
- Mobile: native tab navigation (SF Symbols / Material icons), matching home layout, placeholder screens, Saved under Profile, Android edge-to-edge insets; EAS build profiles; Expo web target disabled.
- CI: lint, typecheck, tests, web build, Android + iOS bundle.
- Docs: spec (converted from PDF with agreed decisions), architecture, database plan, design system, roadmap, testing, AI rules.
