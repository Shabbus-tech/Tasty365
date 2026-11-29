# Design system

Tokens: `packages/design/src/tokens.ts` (single source of truth for web and mobile).

## Colour

| Token | Value | Use |
|---|---|---|
| primary | `#174D36` deep forest green | Brand, primary buttons, active nav |
| secondary | `#84B88A` natural green | Borders, highlights |
| secondarySoft | `#E3F0E4` | Selected backgrounds, badges |
| accent | `#E8B56A` warm gold | Decorative accents only (fails contrast as text) |
| accentText | `#9A6A1F` | Gold-toned text |
| background | `#F7F5EF` warm cream | Page background |
| surface | `#FFFFFF` | Cards |
| text / textMuted / textSubtle | `#1C2420` / `#4F5B55` / `#7D8882` | Text hierarchy (textSubtle for non-essential text only) |
| veg / nonVeg | `#2E8B3A` / `#A0352B` | Indian veg/non-veg marks |
| danger | `#B3261E` | Errors, allergy warnings |

Automated tests check WCAG AA contrast (4.5:1) for the core text/background pairs (`packages/design/src/tokens.test.ts`).

## Spacing, radius, type

- Spacing (4-pt): xs 4 · sm 8 · md 12 · lg 16 · xl 24 · 2xl 32 · 3xl 48
- Radius: sm 8 · md 12 · lg 16 (cards) · xl 24 · pill
- Font sizes: 12 · 14 · 16 · 18 · 22 · 28 · 34. System fonts for now (fast, native feel); a brand typeface can be added later.

## Patterns

- Mobile-first; spacious layouts; rounded cards with subtle borders; minimal clutter.
- **Veg mark:** green square outline with green dot; **non-veg:** red. Always with an accessible label.
- **Coming soon:** dashed card naming the delivery phase — never fake content.
- Nutrition values: always with units and serving size; estimates labelled.
- Dark mode deferred.
