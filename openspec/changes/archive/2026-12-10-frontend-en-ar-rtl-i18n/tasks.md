# Tasks

## 1. i18n Foundation, Arabic Typography & Anti-Flash

- [x] 1.1 Split `resources/js/i18n/locales/en.json` and `ar.json` into namespaced JSON files (`common`, `nav`, `auth`, `main`, `gamesHub`, `games`, `user`, `admin`, `validation`, `errors`) under `resources/js/i18n/locales/{en,ar}/` and register them in `resources/js/i18n/index.ts`; verify existing translated views still render without missing-key warnings.
- [x] 1.2 Add Arabic webfont (`Cairo` or `IBM Plex Sans Arabic`) in `resources/views/app.blade.php` and configure `html[dir="rtl"]` font rules in `resources/css/index.css` so Arabic text uses the Arabic font stack rather than `Archivo Narrow`; verify computed `font-family` in `dir="rtl"`.
- [x] 1.3 Add an inline pre-mount script in `resources/views/app.blade.php` `<head>` that reads `localStorage.getItem('app_language')` and sets `dir` and `lang` on `<html>` before React mounts; verify reloading in `ar` has no LTR-to-RTL flash.

## 2. RTL Layout & Logical CSS Migration

- [x] 2.1 Migrate physical directional Tailwind classes (`ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`, `text-left`, `text-right`, `border-l`, `border-r`, `rounded-l`, `rounded-r`) to logical equivalents (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `text-end`, `border-s`, `border-e`, `rounded-s`, `rounded-e`) across `resources/js/layouts/` and `resources/js/components/`; verify sidebars, navbars, dropdowns, and modals mirror in `dir="rtl"`.
- [x] 2.2 Migrate physical directional Tailwind classes across `resources/js/pages/` (Main, AuthPages, Dashboard, Games, User, Admin) and add `rtl:rotate-180` to directional arrows/chevrons; verify no unintended horizontal overflow or misaligned icons in `dir="rtl"`.
- [x] 2.3 Add `dir="ltr"` isolation to room code inputs/displays, timers, and email fields where needed; verify 6-digit room codes and timers remain left-to-right in Arabic mode.

## 3. UI String Extraction & EN/AR Translation

- [x] 3.1 Extract and translate all hardcoded strings in `Main/*` pages (Home, HowToPlay, Leaderboard, DailyChallenge, Support, Privacy, Terms) and `AuthPages/*` (SignIn, SignUp, Shared) into `main` and `auth` namespaces; verify all text switches between `en` and `ar`.
- [x] 3.2 Extract and translate all hardcoded strings in `Dashboard/*` (GamesHub, Multi) and `User/*` (MyTeam, Store) into `gamesHub` and `user` namespaces; verify all text switches between `en` and `ar`.
- [x] 3.3 Extract and translate all hardcoded strings across all 5 Games (`Games/Bingo`, `Games/TopList`, `Games/GuessThePlayer`, `Games/Career`, `Games/Grid`) into the `games` namespace; verify all game UI, prompts, and result modals switch between `en` and `ar`.
- [x] 3.4 Extract and translate all hardcoded strings in `Admin/*` pages (`Home`, `Core`, `Games`, `Areas`, `Packs`, `Scraper`, `AppVersions`, `PushNotifications`) and shared admin components (`GenericTable`, modals, filters, pagination) into the `admin` namespace; verify all admin tables and forms switch between `en` and `ar`.
- [x] 3.5 Localize Yup validation schemas (`resources/js/services/validation/`), toast notifications (`resources/js/utils/toast.ts`), and `routes/footer.ts` / navigation configs; verify validation errors and toasts render in `ar` when Arabic is active.

## 4. Verification

- [x] 4.1 Run `npm run build` (TypeScript + Vite production build) and confirm zero build or type errors.
- [x] 4.2 Perform a visual LTR/RTL walkthrough across Main, Auth, Games Hub, active Game views, User, and Admin pages in both `en` and `ar` to confirm complete translation and clean RTL layout.
