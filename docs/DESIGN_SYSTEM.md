# Design system

Tokens: `packages/design/src/tokens.ts` (single source of truth for web and mobile).

## Colour

Brand colours come from the **Tasty365 logo** (decision D24): deep royal blue (bowl, "Tasty"), amber → orange (steam, "365") and leaf green, on white.

| Token | Value | Use |
|---|---|---|
| primary | `#17309A` logo royal blue | Buttons, links, active nav, brand text |
| primaryPressed | `#0E1F6B` | Pressed/hover |
| secondary | `#3654D1` lighter royal | Highlights, borders, icons |
| secondarySoft | `#E4E9FB` | Selected backgrounds, badges |
| accent / accentLight | `#F29111` / `#F7B21A` logo orange / amber | Decorative fills, "Today" badge, wordmark "365" — **never body text** |
| accentText | `#A04F05` | Amber-toned text (passes AA) |
| accentSoft / onAccent | `#FFF6E5` / `#101A3D` | Amber panels; text on orange |
| fresh | `#357A1A` leaf green | Success / fresh highlights |
| background / surface | `#FFFFFF` | Page and cards |
| surfaceMuted / border | `#F4F6FE` / `#E2E6F2` | Panels / dividers |
| text / textMuted / textSubtle | `#101A3D` / `#475273` / `#5F6A88` | Text hierarchy (all ≥ 4.5:1 on white) |
| veg / nonVeg | `#2E8B3A` / `#A0352B` | Indian veg/non-veg marks (convention, not brand) |
| danger | `#B3261E` | Errors, allergy warnings |

Wordmark: "Tasty" in primary, "365" in the accentLight → accent gradient (logotypes are exempt from contrast rules). Tagline: **"Healthy Choices, Delicious Days."**

Automated tests check WCAG AA contrast (4.5:1) for the core text/background pairs (`packages/design/src/tokens.test.ts`).

## Spacing, radius, type

- Spacing (4-pt): xs 4 · sm 8 · md 12 · lg 16 · xl 24 · 2xl 32 · 3xl 48
- Radius: sm 8 · md 12 · lg 16 (cards) · xl 24 · pill
- Font sizes: 12 · 14 · 16 · 18 · 22 · 28 · 34. System fonts for now (fast, native feel); a brand typeface can be added later.

## Exceptions

- The Google "G" mark on the sign-in button uses Google's own colours, as their branding guidelines require; it is the only hard-coded colour in the apps.

## Patterns

- Mobile-first; spacious layouts; rounded cards with subtle borders; minimal clutter.
- **Veg mark:** green square outline with green dot; **non-veg:** red. Always with an accessible label.
- **Coming soon:** dashed card naming the delivery phase — never fake content.
- Nutrition values: always with units and serving size; estimates labelled.
- Dark mode deferred.
