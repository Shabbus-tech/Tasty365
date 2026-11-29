# Design system

Tokens: `packages/design/src/tokens.ts` (single source of truth for web and mobile).

## Colour

Brand colours: **white and royal blue** (decision D14, replacing the blueprint's green/cream/gold palette).

| Token | Value | Use |
|---|---|---|
| primary | `#2448C4` deep royal blue | Buttons, links, active nav, brand text (7.5:1 with white) |
| primaryPressed | `#142C80` | Pressed/hover state |
| secondary | `#4169E1` royal blue | Highlights, borders, icons (4.85:1 with white) |
| secondarySoft | `#E3EAFC` | Selected backgrounds, badges |
| background / surface | `#FFFFFF` white | Page and cards (cards use a border to separate) |
| surfaceMuted | `#F4F7FE` | Subtle panels, hover |
| border | `#E2E7F3` | Dividers, card borders |
| text / textMuted / textSubtle | `#111A33` / `#4A5573` / `#636D88` | Text hierarchy (all ≥ 4.5:1 on white) |
| veg / nonVeg | `#2E8B3A` / `#A0352B` | Indian veg/non-veg marks (convention, not brand) |
| danger | `#B3261E` | Errors, allergy warnings |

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
