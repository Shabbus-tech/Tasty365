# Roadmap

| Phase | Scope | Status |
|---|---|---|
| 1 | Monorepo, tooling, CI, design system, docs, app shells with navigation (web, Android, iOS) | ✅ Done |
| 2 | Schema + RLS for profiles/roles; email one-time-code sign-in; onboarding; profile editing; in-app account deletion; draft privacy policy and terms; white + royal blue rebrand | ✅ Built — waiting on Supabase project to go live |
| 2b | Google sign-in ✅ built (appears once enabled in Supabase); Sign in with Apple (needs Apple Developer account) | Apple before App Store submission |
| — | Analytics provider (PostHog): forward the events already tracked (`sign_up_completed`, `sign_in_completed`, `onboarding_completed`) | Later |
| 3 | Nutrition engine (USDA data), 16 draft recipes as content, home daily picks, discover with search/filters, recipe pages (nutrition, scaling, personal warnings, SEO), saved recipes, cooking mode with "I cooked this", on web and mobile | ✅ Built — recipes await kitchen testing and allergen review |
| 3b | Admin dashboard for recipes; server-side session refresh (`proxy.ts`) once server components read user data | Later |
| 4 | Weekly meal planner (web + mobile), automatic grocery list by aisle with ticks and custom items, "fill empty slots", WhatsApp sharing of menu (with Hindi names) and list | ✅ Built — run migration 3 in Supabase |
| 5 | Personal, explainable recommendations (cuisines, goals, time, budget, dislikes, saved, ratings, recency, plan); picks pinned for the day with "show me something else"; personalised "fill empty slots" (web + mobile) | ✅ Built |
| 6 | Free vs Premium rules enforced in the database; subscriptions table + RevenueCat webhook (server-verified); Premium page, paywalls and waitlist (web + mobile); store listing and privacy answers | ✅ Built — payments need store/RevenueCat accounts |
| 6b | In-app purchases: RevenueCat SDK in a development build, store products, sandbox testing, first store submission; Sign in with Apple | Next (needs your accounts) |
| 7a | Product brief stages 1–8: recipe cards, Discover sort and load more, share/print/similar, planner generate/regenerate and totals, grocery amounts, saved collections, profile sections and family profiles, food diary, "Ask" over the recipe database (web + mobile) | ✅ Built — run migrations `20261208`–`20261211` in Supabase |
| 7 | AI features (ingredient-to-recipe, substitutions, meal-plan generator). "Ask" already has a provider interface (`core/assistant.ts`); an AI provider plugs in there, server-side and capped, once a provider and budget are chosen. Onboarding v2 preferences and their priority order are ready to feed generation; outputs must pass `checkSuitability` and the nutrition engine (AI_RULES). | |
| 8 | Launch audit: security, accessibility, performance, SEO | |
| Later | Regional languages for the whole app (the cook's menu is done), quick-commerce links, fasting modes, household sharing, community, videos | |

## Content tasks (owner)

- [ ] **Kitchen-test the 16 draft recipes**, adjust quantities, then set `review.kitchenTested: true`.
- [ ] **Review allergens** of each recipe and set `review.allergensReviewed: true` — reviewed recipes lose the "not yet checked" warning shown to users with allergies.
- [x] Freely licensed photos from Wikimedia Commons (credited) for all recipes.
- [ ] Own food photography of the kitchen-tested dishes to replace the Commons photos over time.
- [ ] Grow the library (target 50–100 at launch); paneer and poha need non-USDA composition data.
- [ ] Decide on licensing IFCT 2017 from NIN.

## Before store submission (owner tasks)

- [ ] Final app name: trademark clearance (India Class 9/41/43), domain, store name availability
- [ ] Apple Developer Program ($99/yr) and Google Play Console ($25 one-time) accounts
- [ ] Expo account (EAS builds)
- [x] Logo added (`docs/brand/`); header, favicon, app icons and splash generated from it
- [ ] Optional: a vector (SVG) version of the logo from the designer for the sharpest results at every size
- [ ] Privacy policy and terms: legal review of the drafts at /privacy and /terms, plus contact details
- [x] Supabase project created
- [ ] Migrations applied; redirect URLs allow-listed (`supabase/README.md`)
- [ ] Domain + custom SMTP (e.g. Resend), then email templates showing the code
