# Tasks

## 1. FotFun Branding & Theme Tokens (Light + Dark)

- [x] 1.1 Update brand name from "Football Games" / "FootballGames" to **FotFun** in `.env.example`, `resources/js/i18n/locales/en/*.json`, `resources/js/i18n/locales/ar/*.json`, and layout fallbacks; verify no visible "Football Games" strings remain in dashboard navigation or page titles.
- [x] 1.2 Audit and refactor `tailwind.config.js` and `resources/css/index.css` to align all surface, border, and accent tokens with the FotFun palette (gold `#FFD700`, orange `#FF7700`, crimson `#E60023`, Deep Navy dark surfaces, Slate-50/White light surfaces) and remove legacy purple/cyan accents; verify `npm run build` compiles cleanly.

## 2. Role-Aware Dashboard Shell, Header & Sidebar

- [x] 2.1 Refactor `resources/js/layouts/DashboardLayout/index.tsx` to replace dark-only `bg-dashboard-bg text-white` with Light/Dark surface classes (`bg-slate-50 text-slate-900 dark:bg-background dark:text-on-surface`) and verify both Light Mode and Dark Mode render cleanly.
- [x] 2.2 Refactor `resources/js/layouts/DashboardLayout/Navbar.tsx` to gate game progression badges (stamina, level, coins, XP) behind `!isAdmin`, pass `{ skip: isAdmin }` to `useGetMyProgressQuery`, display breadcrumbs for Admin, and polish mobile/desktop header spacing; verify Admin header shows zero game stats and makes no progress API call.
- [x] 2.3 Refactor `resources/js/layouts/DashboardLayout/Sidebar.tsx` for Light/Dark surfaces, FotFun orange active indicator (`#FF7700`), and clean role-scoped navigation; verify active states and RTL direction in both EN and AR.

## 3. Unified Button System & Multi-Level Breadcrumbs

- [x] 3.1 Refactor `resources/js/components/ui/Buttons/Button.tsx` (and thin wrappers `PrimaryButton`, `SecondaryButton`, `DangerButton`, `GlassLaunchButton`) to implement unified FotFun variants (`primary`, `secondary`, `danger`, `ghost`) with Light/Dark and disabled/loading states; verify TypeScript build passes with zero broken imports.
- [x] 3.2 Refactor `resources/js/components/common/PageBreadCrumb.tsx` to support multi-level `items` trails, `/dashboard` root link, Light/Dark styling, and RTL chevron rotation; verify backwards compatibility with existing `pageTitle`-only usages.

## 4. Unified `/dashboard` Admin Home & Entity Details Pages

- [x] 4.1 Populate `resources/js/pages/Admin/Home/index.tsx` with the FotFun Admin Overview (KPI cards, activity chart, recent scraper/system status, and quick action buttons) matching the Stitch prototype; verify `/dashboard` renders the populated Admin Overview for admins and User Home for users/guests.
- [x] 4.2 Refactor Admin entity details pages (`PlayerDetails`, `TeamDetails`, `CompetitionDetails`, `CompetitionSeasonDetails`, `ManagerDetails`, `CountryDetails`) to use the multi-level `PageBreadCrumb`, standardized hero header with unified action buttons, and Light/Dark themed content sections; verify all details pages render cleanly in both Light and Dark modes.

## 5. Verification

- [x] 5.1 Run frontend TypeScript check and production build (`npm run build`) and verify zero build or type errors.
- [ ] 5.2 Visually verify Admin (`/dashboard` + entity details) and User (`/dashboard`) in both Light Mode and Dark Mode, and in EN (LTR) and AR (RTL).
