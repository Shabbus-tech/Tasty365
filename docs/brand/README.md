# Brand assets

- `tasty365-logo-original.png` — full logo with wordmark and tagline ("Healthy Choices, Delicious Days.").
- `tasty365-icon-original.png` — bowl icon (on a rounded white tile with shadow).

Generated files (do not edit by hand) come from `python3 -I scripts/build-brand-assets.py`:

| File | Use |
|---|---|
| `apps/web/public/brand/logo.png` | Full logo (transparent), sign-in page, share previews |
| `apps/web/public/brand/mark.png` | Bowl icon (transparent), header |
| `apps/web/src/app/icon.png`, `apple-icon.png`, `favicon.ico` | Browser and home-screen icons |
| `apps/mobile/assets/images/icon.png` | iOS / store icon (white square, no transparency) |
| `apps/mobile/assets/images/android-icon-*.png` | Android adaptive icon (artwork inside the safe zone) + monochrome themed icon |
| `apps/mobile/assets/images/splash-icon.png` | Splash screen |
| `apps/mobile/assets/images/mark.png`, `logo.png` | In-app header and sign-in screen |

Colours used in the UI are defined in `packages/design/src/tokens.ts` (see `docs/DESIGN_SYSTEM.md`).
If the logo changes, replace the originals here and re-run the script.
