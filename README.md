# Tasty365

*Healthy food, made easy. Every day.* — healthy Indian home cooking, made simple.

Web app (Next.js) and Android/iOS apps (Expo) sharing one TypeScript codebase.

## Getting started

Requirements: Node 22+, pnpm 10.

```bash
pnpm install
pnpm dev:web      # http://localhost:3000
pnpm dev:mobile   # scan the QR code with Expo Go, or press a / i for an emulator
pnpm check        # lint + typecheck + tests
```

## Structure

| Path | What |
|---|---|
| `apps/web` | Next.js website and (later) admin |
| `apps/mobile` | Expo app for Google Play and the App Store |
| `packages/core` | Shared domain rules (diet/allergy filtering, vocabularies, brand) |
| `packages/design` | Shared design tokens |
| `docs/` | Spec, architecture, roadmap and safety rules |

See [docs/ROADMAP.md](docs/ROADMAP.md) for progress.
