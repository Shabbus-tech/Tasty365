# Tasty365 — Product Specification

> Source of truth for the product. Converted from *Tasty365 Startup Blueprint & Claude Build Specification* (PDF), with tables restored and the decisions agreed since then recorded in [§0](#0-decisions-since-the-original-blueprint). Keep this file current when decisions change.

**Tagline:** Healthy food, made easy. Every day.
**Positioning:** Healthy Indian home cooking, made simple.
**Initial market:** India · built to expand globally.

---

## 0. Decisions since the original blueprint

| # | Decision | Why |
|---|---|---|
| D1 | Ship as **web app + Android (Google Play) + iOS (App Store)** from the start, not web-only. | Founder decision. |
| D2 | **Monorepo: Next.js (web) + Expo/React Native (mobile)** with shared TypeScript packages. | Next.js gives the best SEO for recipe pages (main growth channel); Expo builds both store apps from one codebase without a Mac. |
| D3 | **In-store billing for in-app subscriptions** via RevenueCat (App Store, Google Play, plus Razorpay/Stripe on web). | Apple and Google require their billing for digital subscriptions bought inside the app. |
| D4 | **Sign-in: email OTP, Google and Sign in with Apple.** | Apple requires Sign in with Apple when other social logins are offered. |
| D5 | **In-app account deletion.** | Apple requirement; also India's DPDP Act 2023. |
| D6 | **"Tasty365" is a working name**, held in `packages/core/src/config.ts` and `apps/mobile/app.json`. | Possible conflict with BuzzFeed's "Tasty"; trademark not yet cleared. Store bundle IDs become permanent only at first submission. |
| D7 | Diet types add **Jain** and treat **egg** as its own user diet (eggetarian). Fasting/vrat modes planned. | Common Indian dietary practices. |
| D8 | Cost shown as **bands (low / medium / high)**, not exact rupees. | Prices vary by city and season; exact figures would often be wrong. |
| D9 | Recipes containing a user's allergens are never shown. Recipes with **unreviewed allergen data are shown to users with allergies with a clear warning** (revised Dec 2026; originally hidden). | Originally fail-closed for safety; revised because no recipe had been reviewed yet, so allergy users saw nothing. Allergens are still derived from ingredients for every recipe. |
| D10 | Mobile shows **5 tabs** (Home, Discover, Planner, Grocery, Profile); Saved lives under Profile. Web desktop shows all 6. | iOS tab bars collapse beyond 5 items. |
| D11 | Planned India-specific features: **share meal plan with household cook via WhatsApp**, regional languages (i18n-ready from the start), quick-commerce (Blinkit/Zepto/Instamart) deep links. | Differentiation for the Indian market. |
| D12 | Nutrition reference data: **IFCT 2017 (NIN, Hyderabad)** first, USDA as fallback. | Covers Indian ingredients and preparations. |
| D13 | Dark mode deferred (as in the blueprint); apps are light-only for now. | Blueprint §17. |
| D14 | **Brand colours: white and royal blue** (primary `#2448C4`, secondary `#4169E1`), replacing green/cream/gold. | Founder decision. |
| D15 | Phase 2 sign-in is **email one-time code**; Google and Sign in with Apple are added before store submission. Accounts are deleted in-app via a database function (no server secret needed). | Google/Apple need developer accounts; Apple requires in-app deletion. |
| D17 | **Recipes are version-controlled content** (`packages/content`), compiled into the web and mobile apps. The database stores only user data (saved recipes, cooking log). Revisit when the admin dashboard is built. | Works offline, fully static SEO pages, reviewable in git, no backend needed to browse; mobile recipe updates ship via EAS Update. |
| D18 | Nutrition data from **USDA FoodData Central (SR Legacy)**, public domain, until IFCT 2017 data is properly licensed from NIN. The open-source `ifct2017` package is AGPL and is **not** used. | Licence safety for a commercial app. |
| D19 | Recipe **diet, allergens, Jain suitability and health tags are derived** from ingredients and calculated nutrition — never set by hand. Health tags use published per-serving thresholds (`HEALTH_TAG_RULES`). | Removes a whole class of human error. |
| D20 | Sign-in accepts **either the email link or the typed code** (secure PKCE flow; the link works on the same device/browser). Typed codes need custom SMTP to edit email templates, which in turn needs a domain. | Founder has no domain yet; Supabase free plan locks templates without SMTP. |
| D21 | The **grocery list is computed** from the week's plan every time; only ticks and custom items are stored. Weeks run Monday–Sunday in India time. Planner is free for now; which parts become Premium is decided in Phase 6. | Always consistent with the plan; less data to keep in sync. |
| D22 | Recommendations are a **deterministic, explainable score** (`rec-v1` in `core/recommend.ts`) applied only after the safety filter. Today's picks are **pinned on the device** (per user, per day) rather than in a `daily_recommendations` table. | Explainability; no extra table or server job; works offline. Revisit if picks must sync across devices. |
| D23 | **One "Sign in or create an account" entry point** (email link/code or Google). New accounts are created on first sign-in and routed to onboarding; returning users go Home ("Welcome back"). The app never reveals whether an email has an account. Sign-up vs sign-in is still distinguished for analytics. | Passwordless auth makes sign-up and sign-in the same action; avoids dead ends and account enumeration. |
| D24 | **Logo and brand colours** from the founder's logo: royal blue `#17309A` (primary), amber→orange `#F7B21A`→`#F29111` (accent, decorative only), leaf green `#357A1A`; tagline **"Healthy Choices, Delicious Days."** Supersedes D14. | Founder's logo. |
| D25 | **Free vs Premium**: free = up to 10 saved recipes, planning today + 2 days, no auto-fill, no nutrition-goal filters; Premium removes these. Limits are enforced by **database policies** (`is_premium()`), mirrored in `core/premium.ts` (sync-tested). Subscriptions are written only by the RevenueCat webhook (Vercel route, service role). Until payments are live the paywall offers a **waitlist** (demand validation, blueprint §14). | Server-side entitlement per blueprint; validate willingness to pay before building payments. |
| D26 | **Broader than Indian food**: international cuisines (Italian, Mediterranean, Middle Eastern, Mexican, Asian, American, Continental) and dish types (first: a Salads collection). Positioning: "Healthy home cooking from India and around the world". Titles may not make claims the numbers don't support ("Protein" ⇒ high-protein tag; "Keto" ⇒ ≤ 10 g net carbs) and no detox/cure claims (tested). Paneer uses queso fresco as an approximate reference, shown as "approximate". | Founder decision; keep claims honest. |
| D27 | **Free testing period**: while the app is being tested, every user gets all Premium features free (`app_settings.everyone_premium`, enforced in the database via `is_premium()`; apps read the same flag). Premium page says so; prices shown apply after launch. Turn off with one SQL line at launch. Price teasers always show real amounts and billing period ("₹99/month or ₹799/year"; "₹67/month, billed yearly"). | Founder decision; honest pricing. |
| D28 | **Onboarding v2**: optional cooking skill, kitchen equipment and spice level; mustard allergen; 10 more cuisines; goals incl. fibre, added sugar and weight management (treated as general balance — never calorie restriction or weight-loss claims). Preferences drive the deterministic recommender in a fixed priority order (allergies/diet hard filters first). Custom allergies are matched to ingredients and unreviewed recipes carry a warning for users with any allergy (see D9). | Founder request; safety first. |
| D29 | **UI redesign (Dec 2026)**: calm, photo-led, editorial look. Warm near-black ink `#1D1B18` on white with warm greys (`#F8F6F2`, `#F1EEE8`); royal blue and amber stay as small brand accents and in the logo. Serif display headings (Fraunces) with Inter body text; pill buttons; borderless photo cards; recipe rows that scroll sideways on Home; advanced Discover filters behind a Filters panel. Applies to both the website and the phone app; Home rows and category shortcuts are shared data in `@tasty365/content`. Updates D24 (logo colours are no longer the main UI colours). | Founder request: the previous UI felt busy. |
| D30 | **Lighter and Hearty meal collections** (founder request for weight-loss and weight-gain categories). They are calorie-based collections with published per-serving thresholds on derived nutrition. *Lighter meals*: no side dishes, ≤ 400 kcal, ≥ 12 g protein, ≥ 4 g fibre. *Hearty meals*: ≥ 450 kcal, ≥ 15 g protein. They are labelled by what the food is, never by outcome: no "weight loss" or "weight gain" wording. | AI_RULES §9 and FSSAI/ASCI guidance on health claims; the same calorie facts serve both goals honestly. |
| D31 | **Main food focus at sign-up**: *Lose weight*, *Gain weight*, *Eat healthy* or *Tasty food* (single choice, optional, editable). It is the strongest preference after safety in the recommender. Lose weight lifts Lighter meals, gain weight lifts Hearty meals (D30 rules), eat healthy lifts Balanced and high-fibre recipes, and tasty food lifts comfort favourites (curries, rice dishes, parathas, rolls, snacks). Weight wording appears only as the user's own choice. Recipes and reasons describe the food. A not-medical-advice note is shown for the weight options. There are no calorie targets. | Founder request; stays within AI_RULES §9. |
| D32 | **Several diets and focuses**. *How do you eat?* and *What are you mainly looking for?* are multi-select. Diets are a union: each choice means "show me this kind of food". Non-vegetarian alone shows meat, fish and egg dishes; add Vegetarian to see veg too. Eggetarian and pescatarian include vegetarian food, and No preference shows everything and stands alone. Jain rules apply when Jain is combined only with Vegan or Vegetarian. With several diets, recipes fitting the stricter choices get a small ranking lift. Lose weight and gain weight can't be combined (also enforced in the database). Supersedes the single-choice part of D31. | Founder request: non-vegetarians who also want vegetarian food. |
| D33 | **3D look and feel (Dec 2026)**: depth across web and the phone app without 3D models or WebGL. Layered warm shadows (shared tokens in `@tasty365/design`), photo cards that tilt toward the pointer or finger with a soft highlight and floating tags, and raised buttons, chips and choices that press in. Reduce Motion keeps the shadows and turns the movement off. Builds on D29's calm, photo-led look. | Founder request ("make the app 3D"); chose depth and motion over a 3D scene so pages stay fast and accessible. |
| D34 | **3D home world (Dec 2026)**: the website's home page scrolls through an original WebGL scene built in code with three.js — a thali at sunrise, breakfast, a spice box, fresh produce and a dinner handi under the stars — while content floats over it in frosted glass panels that swing in with a 3D turn. Sky and light follow the time of day; a small clock shows it. three.js loads only on the home page, after the content; no downloaded models. Without WebGL the sky colours still change; Reduce Motion keeps the camera still. Cards, recipe steps and sections on other pages swing in on scroll (CSS scroll timelines). Extends D33. | Founder request: "completely 3D feel when scrolling", inspired by immersive scroll sites. |
| D16 | Seed recipes move to **Phase 3**, with the nutrition engine, so no recipe ever ships with uncalculated nutrition. | AI_RULES §1. |

---

## 1. Product vision

Tasty365 is a personalised daily cooking and nutrition companion. It helps people decide what to cook through health-conscious recipes, nutritional information, meal planning, ingredient-based discovery and grocery lists.

### Problems to solve
- People struggle to decide what to cook every day.
- Healthy recipes are hard to discover and evaluate.
- People often lack practical nutritional information.
- Meal planning and shopping lists take time.
- Users need recipes matching ingredients, budget, time and dietary preferences.
- Healthy eating can become repetitive or hard to sustain.

### Product solution
- 365-day recipe discovery.
- Separate vegetarian and non-vegetarian experiences.
- Nutrition-aware recipe recommendations.
- Personalised daily meal suggestions.
- Ingredient-to-recipe discovery.
- Weekly meal planning.
- Smart grocery lists.
- Recipe favourites and cooking guidance.

**Strongest differentiator:** not 365 recipes, but helping users make better food decisions every day based on preferences, ingredients, time, budget and lifestyle.

## 2. Brand & audience

- **Primary market:** India. **Secondary:** international markets.
- **Audience:** working professionals and busy households; families cooking everyday meals; fitness- and nutrition-conscious users; students and budget-conscious cooks.
- **Brand personality:** modern, friendly, trustworthy, practical, inclusive, healthy but not intimidating.

## 3. Main navigation

| Section | Purpose |
|---|---|
| Home | Personalised daily discovery |
| Discover | Browse and search recipes |
| Meal Planner | Weekly meal planning |
| Grocery List | Shopping list management |
| Saved | Favourite recipes |
| Profile | Preferences, account and subscription |

Defined once in `packages/core/src/navigation.ts`. See D10 for mobile layout.

## 4. Home screen

Personalised, attractive and useful: personal greeting · daily featured recipe(s) · Veg and Non-Veg entry points · breakfast, lunch, dinner and snacks · ingredient-based finder · quick recipes · health-focused categories · weekly planner preview · seasonal recipes · subtle premium upgrade.

## 5. Recipe system

### Classification
- **Recipe diet** (what it contains): vegan, vegetarian, egg, pescatarian, non-vegetarian; plus a `jainFriendly` flag.
- **Health tags** (rule-based, see [AI_RULES.md](AI_RULES.md)): balanced, high protein, high fibre, lower sodium, lower saturated fat, lighter portion. Outcome claims such as "weight loss" or "gut healing" are not used.
- **Lifestyle:** under 15 minutes, under 30 minutes, budget-friendly, one-pot, family, meal-prep, beginner-friendly.
- **Cuisine:** Andhra, Telangana, Tamil, Kerala, Karnataka, North Indian, Punjabi, Bengali, Maharashtrian, Gujarati, Indian fusion, other.

### Recipe fields
Name, slug, description, images · diet, cuisine, meal type, health tags · prep, cook and total time, difficulty, servings · ingredients with quantities, units and notes · steps and step media · nutrition and serving size · allergens (with review status), substitutions, cost band · status, source and review status.

### Recipe detail page
Hero image and title · description and health tags · times, difficulty, servings · cost band · nutrition panel · ingredients with quantity controls · serving-size adjustment · step-by-step instructions · tips and substitutions · allergen information · save, add to meal plan, add to grocery list · cooking mode.

### Nutrition panel (per serving)

| Nutrient | Unit |
|---|---|
| Calories | kcal |
| Protein | g |
| Carbohydrates | g |
| Fat | g |
| Fibre | g |
| Sugar | g |
| Sodium | mg |
| Saturated fat | g |

**Nutrition accuracy is critical:** never let AI invent nutrient values. Calculate from ingredient quantities using reliable food composition data, validate ingredient mappings, make portion sizes explicit, track sources and calculation versions, and clearly label estimates.

## 6. 365-day recommendation system

Not a static list. Each day: one featured vegetarian and one featured non-vegetarian recipe, optional breakfast/snack highlights, and personalised alternatives.

**Inputs:** dietary preference and allergies · cuisine and disliked ingredients · cooking time and budget · goals and serving size · recipe history and recency · feedback and ratings · seasonal ingredients (when reliable data exists).

**Implemented (rec-v1):** +3 favourite cuisine; +1–3 recipe health tag matching a goal; +2 within cooking-time preference (−1.5/−3 when over; −1 if soaking needed for quick cooks); budget fit ±; −10 disliked ingredient; +1.5 saved; ±(rating − 3); −6 cooked ≤3 days ago, −3 ≤7 days; −2 planned within 3 days; −2 yesterday's pick; tiny date-based tie-breaker. Top positive reasons are shown to the user.

**Rules:** start with a deterministic, explainable scoring system. Hard-exclude recipes that conflict with allergies or diet (`checkSuitability` in `packages/core`). Avoid repetition. Keep picks stable for the day unless the user refreshes.

## 7. AI features (later phases)

Ingredient-to-recipe assistant · substitution assistant · weekly meal-plan generator using verified recipes · recipe and cooking Q&A.

AI output must be structured and validated, prefer existing verified recipes, never supply nutrition (calculated separately), and respect allergies, preferences, time and budget. Server-side calls only; API keys never in clients; rate limits, usage limits and logging.

## 8. Onboarding

- **Diet:** vegetarian, Jain, eggetarian, vegan, pescatarian, non-vegetarian, no preference.
- **Cuisines** · **goals** (balanced eating, higher protein, meal-planning support, portion awareness, more vegetables, general wellness).
- **Allergies:** dairy, peanuts, tree nuts, eggs, fish, shellfish, soy, gluten, sesame, plus custom.
- Disliked ingredients · cooking time · budget · household size.
- Collect optional information only when genuinely needed; avoid unnecessary sensitive health data.

Progressive onboarding with a progress indicator; everything editable later. Never position the product as diagnosis or treatment.

## 9. Sitemap

Landing/app entry · onboarding · home · discover · veg and non-veg lists · health categories · cuisine and meal-type browsing · search · recipe detail · cooking mode · meal planner · grocery list · saved · profile and preferences · premium · login/signup · settings · privacy policy and terms.

## 10. Technology stack

| Layer | Technology | Purpose |
|---|---|---|
| Monorepo | pnpm workspaces + Turborepo | Shared code, one CI |
| Web | Next.js (App Router), TypeScript | Website, SEO recipe pages, admin |
| Web styling | Tailwind CSS, Lucide icons | Styling, icons |
| Mobile | Expo + Expo Router (React Native), TypeScript | Android and iOS apps |
| Mobile builds | EAS Build / Submit / Update | Store builds without a Mac, OTA updates |
| Shared | `@tasty365/core`, `@tasty365/design` (later `@tasty365/api`) | Domain rules, design tokens, data access |
| Backend | Supabase (Postgres, Auth, Storage, RLS) | Data, accounts, images |
| Hosting | Vercel (web) | Deployment |
| Payments | RevenueCat (+ App Store, Google Play, Razorpay/Stripe web) | Subscriptions |
| Analytics | PostHog or comparable | Product analytics |
| Email | Resend or comparable | Transactional email |
| Nutrition | IFCT 2017, USDA fallback | Nutrition calculation |
| AI | Provider-independent, server-side | AI features |

Use a maintainable architecture and avoid unnecessary dependencies.

## 11. Database

See [DATABASE.md](DATABASE.md).

## 12. Nutrition engine

Normalise quantities to grams (including Indian household measures: katori, cup, tsp, "1 medium onion") → map ingredients to food composition records → compute per ingredient → aggregate → divide by servings → store with data provenance and calculation version → validate substitutions and mappings → label estimates. **AI is not the source of truth for nutrition.**

## 13. Admin dashboard

Overview · create, edit, delete, publish and unpublish recipes · upload images · manage ingredients, nutrition, tags, categories and steps · bulk CSV import · schedule daily and featured recipes · review user feedback · flag nutrition for review · user and subscription statistics · manage premium content · role-based access with server-side authorisation.

## 14. Monetisation

**Free:** daily recipes, basic discovery and search, basic nutrition, basic filters, limited saves, basic grocery list.

**Premium:** full weekly meal planning, unlimited saves, advanced nutrition filters, AI ingredient-to-recipe and meal plans (when built), automated grocery lists, substitutions (when built), ad-free, premium collections.

| Plan | Proposed test price |
|---|---|
| Monthly | ₹99 |
| Quarterly | ₹249 |
| Annual | ₹799 (lead with this; consider testing ₹499) |

These are pricing experiments, not validated benchmarks. Validate demand with a waitlist before building payments. Premium entitlement must be checked server-side, never by UI visibility alone.

**Other revenue:** non-intrusive ads for free users after validation; clearly labelled sponsored recipes; affiliate links (kitchen products, quick-commerce baskets); paid recipe collections and meal guides.

## 15. Growth & marketing

Instagram recipe content · YouTube Shorts (quick meals, healthy breakfasts, ingredient-based cooking, budget recipes) · Pinterest · **WhatsApp channel with the daily veg/non-veg pick** · SEO (healthy Indian recipes, cuisine-specific, high-protein, 15-minute meals, weekly meal planning) · app store optimisation.

## 16. Analytics

| Event | Purpose |
|---|---|
| Signup completed | Onboarding conversion |
| Preference selected | Personalisation |
| Recipe viewed | Content interest |
| Recipe saved | Recipe value |
| Recipe cooked ("I cooked this" button) | Real engagement |
| Meal plan created | Feature use |
| Grocery list created | User utility |
| Premium page viewed | Monetisation interest |
| Subscription purchased | Conversion |
| Subscription cancelled | Churn |
| Search performed | Discovery |
| Ingredient search used | Feature interest |

**North Star:** weekly recipes cooked. **Secondary:** WAU, recipes saved, meal plans, grocery lists, premium conversion, 30-day retention.

## 17. Design system

See [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md). White and royal blue (D14): primary `#2448C4`, secondary `#4169E1`, white backgrounds. Mobile-first, high-quality food photography, spacious layouts, rounded cards, accessible contrast, smooth interactions. Dark mode deferred.

## 18. MVP scope

**Build first:** web app plus Android and iOS apps · auth and onboarding · diet and allergy management · Veg/Non-Veg separation · recipe database and admin · daily featured recipes · discovery, search, filters · recipe detail and nutrition · favourites · meal planner · grocery list · analytics foundations · premium architecture.

**Build later:** AI chatbot · photo-based pantry detection · AI nutrition coaching · community and sharing · cooking videos and voice assistant · grocery delivery integrations · wearables · medical meal plans.

## 19. 90-day roadmap

| Days | Focus |
|---|---|
| 1–15 | Validation: interviews, demand testing (landing page + WhatsApp channel), product decisions |
| 16–30 | Content foundation, first verified recipes, schema |
| 31–60 | MVP: onboarding, discovery, recipe details, favourites |
| 61–75 | Meal planning, grocery list, premium foundations, testing |
| 76–90 | Launch preparation, marketing, analytics, performance, feedback |

Engineering phases: [ROADMAP.md](ROADMAP.md).

## 20–22. Development workflow

Implement one phase at a time; analyse and propose before coding; test each phase; commit working changes; keep docs current; avoid full rewrites for small fixes; **never claim placeholder functionality is complete.**

## 23. Pre-launch audit

Auth and sessions · database and RLS · admin authorisation · privacy and data protection (DPDP) · recipe quality and nutrition accuracy · allergy handling · recommendation constraints · planner and grocery workflows · premium and payment verification · API key security and rate limiting · responsive design and accessibility · SEO and performance · analytics and error handling · loading, empty and failure states · testing and deployment checklist · **app store requirements** (privacy labels, account deletion, Sign in with Apple, in-app purchase rules, content rating).

Do not claim security, nutrition or health functionality is independently validated if it has not been reviewed.
