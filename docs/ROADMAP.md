# Roadmap

| Phase | Scope | Status |
|---|---|---|
| 1 | Monorepo, tooling, CI, design system, docs, app shells with navigation (web, Android, iOS) | ✅ Done |
| 2 | Schema + RLS for profiles/roles; email one-time-code sign-in; onboarding; profile editing; in-app account deletion; draft privacy policy and terms; white + royal blue rebrand | ✅ Built — waiting on Supabase project to go live |
| 2b | Google sign-in and Sign in with Apple (need developer accounts) | Before store submission |
| 3 | Recipe schema + seed recipes, nutrition engine (IFCT 2017) + panel, home, discover, search, filters, recipe detail, saved recipes, cooking mode, admin import; server-side session refresh (`proxy.ts`) | Next |
| 4 | Meal planner and grocery list; share plan with cook via WhatsApp | |
| 5 | Deterministic daily recommendation engine | |
| 6 | Premium: RevenueCat, server-verified entitlements, paywall; store listings and first submission | |
| 7 | AI features (ingredient-to-recipe, substitutions, meal-plan generator) | |
| 8 | Launch audit: security, accessibility, performance, SEO | |
| Later | Regional languages, quick-commerce links, fasting modes, household sharing, community, videos | |

## Before store submission (owner tasks)

- [ ] Final app name: trademark clearance (India Class 9/41/43), domain, store name availability
- [ ] Apple Developer Program ($99/yr) and Google Play Console ($25 one-time) accounts
- [ ] Expo account (EAS builds)
- [ ] App icon and splash artwork
- [ ] Privacy policy and terms: legal review of the drafts at /privacy and /terms, plus contact details
- [ ] Supabase project (Mumbai region), migrations applied, email template with `{{ .Token }}`, custom SMTP
