# Design

## Context

See [proposal.md](./proposal.md) for motivation. Currently `resources/js/i18n/index.ts` initializes `i18next` with two flat JSON files (`en.json`, `ar.json`), `LanguageSwitcher` toggles `en`/`ar` in `localStorage("app_language")`, and `updateHtmlDirection` sets `document.documentElement.dir`. However, 342 of 351 TS/TSX files still contain hardcoded English strings, ~645 Tailwind directional classes use physical properties (`ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`, `text-left`, `text-right`, `border-l`, `border-r`), and `resources/css/index.css` applies `font-body` (`Archivo Narrow`) to `body`, overriding the `html[dir="rtl"]` fallback font.

## Goals / Non-Goals

**Goals:**
- Organize translations into maintainable feature namespaces so every area (Main, Auth, Games Hub, 5 Games, User, Admin, Validation/Errors) can be translated and reviewed cleanly.
- Use Tailwind CSS v3.4's built-in logical properties (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `text-end`, `border-s`, `border-e`, `rounded-s`, `rounded-e`) and `rtl:` variants for automatic LTR/RTL mirroring.
- Eliminate initial LTR-to-RTL flash on reload and ensure crisp Arabic typography.

**Non-Goals:**
- Backend Laravel localization (`lang/`, `Accept-Language` middleware, `user_settings` DB sync).
- Translating database/scraped entity data (players, teams, competitions, countries).

## Decisions

1. **Namespaced JSON locales (`resources/js/i18n/locales/{en,ar}/*.json`)**
   - *Choice*: Split into `common`, `nav`, `auth`, `main`, `gamesHub`, `games`, `user`, `admin`, `validation`, and `errors`, loaded in `i18n/index.ts` (keeping `defaultNS: 'common'` or merged/namespaced access).
   - *Rationale*: A single 2,000+ line JSON file becomes hard to maintain and causes merge conflicts. Namespaces map directly to `resources/js/pages/` and `components/`.
   - *Alternative*: Keep a single `en.json`/`ar.json`. Rejected due to scale across 351 files.

2. **Logical Tailwind classes over `rtl:` overrides**
   - *Choice*: Replace physical directional classes (`ml-4`, `pr-2`, `left-0`, `text-left`, `border-r`) with logical equivalents (`ms-4`, `pe-2`, `start-0`, `text-start`, `border-e`). Reserve `rtl:` for transforms (`rtl:rotate-180` on directional chevrons/arrows, `rtl:-translate-x-full` on drawers).
   - *Rationale*: Tailwind v3.4.17 natively supports logical properties, cutting class duplication in half.

3. **Arabic Typography (`Cairo` / `IBM Plex Sans Arabic`)**
   - *Choice*: Load `Cairo` (or `IBM Plex Sans Arabic`) via Google Fonts in `resources/views/app.blade.php` and apply it in `resources/css/index.css` when `html[dir="rtl"]` is set, overriding `font-body` / `font-headline` / `font-sans`.
   - *Rationale*: `Archivo Narrow` has no Arabic glyphs, causing inconsistent system fallbacks.

4. **Pre-mount direction script in `app.blade.php`**
   - *Choice*: Add a tiny inline `<script>` in `<head>` of `resources/views/app.blade.php` that reads `localStorage.getItem('app_language')` and sets `document.documentElement.dir` and `lang` before Vite/React loads.
   - *Rationale*: Prevents a visible LTR-to-RTL layout jump on initial page load.

## Risks / Trade-offs

- **Third-party UI libraries (MUI, FullCalendar, ApexCharts, SweetAlert2, Swiper)** -> Audit each library's RTL behavior (e.g., `dir="rtl"` propagation, Swiper `rtl` prop, SweetAlert2 text alignment) during layout verification.
- **Hardcoded strings in constants/config files (e.g., `routes/footer.ts`, `sidebar` nav configs, Yup schemas)** -> Use translation keys (resolved via `t(key)` at render time or `i18n.t(key)` in validation schemas) instead of static strings evaluated at module import time.
- **Numeric/code reversal in RTL** -> Wrap room codes, timers (`05:30`), and email inputs with `dir="ltr"` where needed.
