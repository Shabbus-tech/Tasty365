# Store listing and submission checklist

Draft copy and answers for Google Play and the App Store. Review before submitting:
the privacy answers must match what the app actually does at the time of submission.

## Identity

| Field | Value |
|---|---|
| App name | Tasty365 (working name — confirm trademark first) |
| Short description / subtitle (≤30 chars, iOS) | Healthy Indian meal planner |
| Bundle ID / package | `com.tasty365.app` (permanent after first upload) |
| Category | Food & Drink (secondary: Health & Fitness — avoid unless reviewed) |
| Content rating | Everyone / 4+ (no user-generated content, no ads yet) |
| Price | Free with in-app subscriptions |
| Support URL | https://tasty365.vercel.app (add a contact page/email before launch) |
| Privacy policy URL | https://tasty365.vercel.app/privacy (**must be legally reviewed**) |

## Google Play short description (≤80 chars)

Healthy Indian recipes, honest nutrition and weekly meal plans with grocery lists.

## Full description (Play ≤4000 chars / App Store)

**Healthy Choices, Delicious Days.**

Tasty365 helps you decide what to cook every day — healthy Indian home cooking, made simple.

• **Today's picks** — a veg, non-veg and breakfast idea chosen for you, with the reason why.
• **Honest nutrition** — calories, protein, fibre, sodium and more per serving, calculated from ingredients using public food-composition data.
• **Safe for your diet** — vegetarian, eggetarian, Jain, vegan or non-veg; recipes containing your allergens are never suggested.
• **Weekly meal planner** — plan breakfast, lunch and dinner for the family, with servings that match your household.
• **Automatic grocery list** — combined quantities, grouped by shop section, ready to share.
• **Share with your cook** — send the week's menu on WhatsApp with Hindi dish names.
• **Cooking mode** — big, step-by-step instructions that keep your screen on.
• Regional favourites: Andhra, Tamil, Kerala, Gujarati, Punjabi and more.

**Tasty365 Premium**: plan the whole week ahead, fill your week automatically, save unlimited recipes and filter by nutrition goals.

Tasty365 offers general cooking guidance, not medical or dietary advice.

## Keywords (App Store, ≤100 chars)

indian recipes,meal planner,healthy,veg,diet,grocery list,nutrition,tiffin,dal,jain

## Screenshots needed

Phone (6.7" iPhone and Android): Home picks · Recipe with nutrition · Planner · Grocery list · Cooking mode · Premium. Use real food photos once available.

## Google Play — Data safety (draft)

| Data | Collected | Shared | Purpose | Optional |
|---|---|---|---|---|
| Email address | Yes | No | Account management | No |
| Name (first name, optional) | Yes | No | App functionality (greeting) | Yes |
| Health info: food allergies (with consent) | Yes | No | App functionality (filtering recipes) | Yes |
| Other user-generated content: diet, cuisines, goals, meal plans, saved recipes, cooking log | Yes | No | App functionality, personalisation | Yes |
| Purchase history (subscriptions) | Yes, once payments are live | Processed by RevenueCat / stores | App functionality | — |
| App activity analytics | Not yet (add when an analytics provider is connected) | — | — | — |

- Data is encrypted in transit: **Yes** (HTTPS).
- Users can request deletion: **Yes** — in-app (Profile → Delete account).

## App Store — App Privacy (draft)

- **Contact info → Email address**: App functionality; linked to the user; not used for tracking.
- **Contact info → Name** (optional): App functionality; linked; no tracking.
- **Health & Fitness → Health** (allergy information, optional, with consent): App functionality; linked; no tracking.
- **User content → Other user content** (preferences, plans, saved recipes): App functionality, product personalisation; linked; no tracking.
- **Purchases** (when live): App functionality; linked; no tracking.
- **Tracking**: No.

## Apple-specific requirements

- [ ] **Sign in with Apple** — required because "Continue with Google" is offered (Guideline 4.8). Needs the Apple Developer account.
- [ ] In-app purchases for Premium via StoreKit (RevenueCat); no links to outside payment from the iOS app.
- [x] In-app account deletion (Guideline 5.1.1(v)).
- [x] `ITSAppUsesNonExemptEncryption = false` (only standard HTTPS).

## Accounts and setup still needed

- [ ] Apple Developer Program ($99/year), Google Play Console ($25 once), Expo account (EAS builds).
- [ ] RevenueCat project; products `tasty365_premium_monthly`, `_quarterly`, `_annual` created in both stores and mapped to a `premium` entitlement.
- [ ] RevenueCat webhook → `https://tasty365.vercel.app/api/webhooks/revenuecat` with `Authorization: Bearer <REVENUECAT_WEBHOOK_SECRET>`; set `SUPABASE_SERVICE_ROLE_KEY` and `REVENUECAT_WEBHOOK_SECRET` in Vercel (server-only).
- [ ] Add `react-native-purchases` to the mobile app (needs a development build, not Expo Go), log in with the Supabase user id (`Purchases.logIn(user.id)`) so webhooks map to the right account.
- [ ] Store listing graphics: feature graphic (Play 1024×500), screenshots, app preview video (optional).
