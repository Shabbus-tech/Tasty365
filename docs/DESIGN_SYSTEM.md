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

## Depth (3D look and feel, D33)

Tokens in `packages/design/src/depth.ts`, shared by web (CSS variables `--t-shadow-*`, `--t-depth-*`) and mobile (React Native `boxShadow` takes the same strings).

- **Shadows** are layered (a contact shadow plus a soft ambient one) and tinted with the warm ink, never pure black: `sm` resting buttons and chips · `md` resting cards and photos · `lg` lifted cards and hero photos · `xl` dialogs · `pressed` a control pushed into the page · `well` an input sunk into the page.
- **Tilt:** photo cards turn toward the pointer (web, `components/tilt.tsx`) or lean toward the finger while pressed (both apps; mobile `components/press3d.tsx`), up to 7°, lift and catch a soft highlight. Tags on a photo float above it (`tilt-pop`). Big surfaces use a smaller tilt (hero 4–5°, planner banner 2.5°). The maths is `tiltFor()` (tested).
- **Raised controls:** primary and outline buttons, chips, choices and shortcut tiles rest on `sm`, rise on hover and press in (scale 0.97, `pressed` shadow) when clicked. Selected choices and chips stay pressed in. Web: the `RAISED` class string in `components/ui.tsx`.
- **Reduce Motion:** shadows stay; tilt, lift and press movement are switched off on both platforms.
- No 3D libraries or WebGL: everything is CSS transforms (web) and Reanimated (mobile), so pages stay light.

## 3D home world and scroll reveal (D34)

- **Home world** (`apps/web/src/components/scene`): a fixed WebGL canvas behind the home page. Scroll progress moves the camera along a path with five stops (`SCENE_STOPS`); the camera eases and lingers at each. Sky, ground and light blend through `SKY_KEYS` (sunrise → midday → golden hour → dusk → night); a clock pill shows 7:00 am → 9:00 pm. All maths and food colours are in `packages/design/src/scene.ts` (tested). Food colours colour 3D models only and never carry text.
- **Everything is drawn in code** from simple shapes and canvas textures (roti spots, rice grains, rangoli). No downloaded models or images, so nothing to license.
- **Content over the world** sits in frosted glass panels (`PANEL` in `components/ui.tsx`).
- **Scroll reveal** (`.reveal-3d`): panels, recipe cards in grids, Explore tiles, recipe steps and recipe sections swing up out of the page as they scroll in. CSS scroll timelines; browsers without them just show the content.
- **Performance and access:** three.js is loaded only on the home page, after the content. Phones and low-power devices get fewer particles, no shadows and a lower resolution; the loop pauses in background tabs. The canvas is hidden from screen readers. Reduce Motion: camera and objects stay still (sky colours still change) and reveals are off. No WebGL: the page background still follows the sky colours.

## Exceptions

- The Google "G" mark on the sign-in button uses Google's own colours, as their branding guidelines require; it is the only hard-coded colour in the apps.

## Patterns

- Mobile-first; spacious layouts; rounded cards on soft depth shadows; minimal clutter.
- **Veg mark:** green square outline with green dot; **non-veg:** red. Always with an accessible label.
- **Coming soon:** dashed card naming the delivery phase — never fake content.
- Nutrition values: always with units and serving size; estimates labelled.
- Dark mode deferred.
