# Architecture

## Folder map

- `src/app/` — routes and pages (App Router). A page composes components; keep page files thin.
- `src/components/` — reusable UI grouped by area: `auth/`, `dashboards/`, `home/`, `layout/`, `providers/`, `ui/`, `foundation/`.
- `src/state/` — app-wide state (React context providers such as `PlatformContext`). Feature-only state belongs with its feature.
- `src/mocks/` — fake/demo data only (`mock-data`, `public-content`, `doctor-bn`, `reviews`). Real API code should replace imports from here without touching screens.
- `src/config/` — app and model configuration.
- `src/lib/` — domain logic and helpers (triage, photo, utils).
- `src/types/` — shared TypeScript types.
- `src/i18n/` + `messages/` — next-intl setup and bn/en messages.

## Public assets

- `public/images/hero-hand-phone.webp` — home hero.
- `public/images/auth-dermatologist.webp` — auth screens.
- `public/images/lesions/` — ISIC lesion photos (see `CREDITS.md` there).

Put a new image under `public/images/` named for where it is used, and update its references in the same commit.

## Rules

- New screen: add a route in `src/app/`, put its sections in the matching `src/components/<area>/` folder.
- New fake data: `src/mocks/` only, never inside a screen file.
- New app-wide state: `src/state/`; feature state stays with the feature.
- Never add a script that runs an unknown file before `next dev/build/start`, and keep config files small and readable.
