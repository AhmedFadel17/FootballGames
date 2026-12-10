# Proposal

## Why

FootballGames currently has `i18next` and `react-i18next` installed, but only 9 of 351 frontend TypeScript/TSX files use translations and ~645 Tailwind directional classes use physical properties (`ml-`, `mr-`, `pl-`, `pr-`, `left-`, `right-`, `text-left`, `text-right`). As a result, Arabic (`ar`) users see mostly English text, an English-only font, and a left-to-right layout that does not mirror properly.

## What Changes

- **Full Frontend EN/AR Localization**: Split the monolithic `en.json`/`ar.json` into feature namespaces and extract all hardcoded UI strings across Main/Public pages, Auth, Dashboard/Games Hub, all 5 Games (Bingo, TopList, GuessThePlayer, Career, Grid), User pages (MyTeam, Store), Admin panel (including `GenericTable`), and client-side validation/toast messages.
- **Full RTL Layout Mirroring**: Migrate physical directional Tailwind classes to logical properties (`ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `text-end`, `border-s`, `border-e`, `rounded-s`, `rounded-e`), mirror sidebars, drawers, dropdowns, modals, and directional icons, and keep numeric/code values (`dir="ltr"`) readable.
- **Arabic Typography & Anti-Flash**: Load an Arabic webfont (e.g., Cairo or IBM Plex Sans Arabic) for `dir="rtl"` and sync `<html dir>` / `<html lang>` from `localStorage("app_language")` before React mounts to prevent initial LTR-to-RTL layout flash.
- **Scope Boundary**: Frontend-only. Database/scraped entity data (players, teams, competitions, countries) and backend Laravel localization (`lang/`, `Accept-Language`, `user_settings` persistence) are out of scope.

## Capabilities

### New Capabilities
- `frontend-i18n`: Complete English/Arabic UI translation coverage across all user, game, auth, public, and admin frontend views, with namespaced locale resources and client-side validation/toast localization.
- `rtl-layout`: Right-to-left (RTL) layout mirroring, logical CSS/Tailwind directional utilities, Arabic typography, and flash-free initial direction initialization.

### Modified Capabilities
<!-- None: no existing specs exist under openspec/specs/ -->

## Impact

- **Frontend (`resources/js/`)**: `i18n/` locale files and config, `layouts/`, `components/`, `pages/` (Main, AuthPages, Dashboard, Games, User, Admin), `services/validation/`, and `utils/toast.ts`.
- **Root Template & Styles**: `resources/views/app.blade.php`, `resources/css/index.css`, `tailwind.config.js`.
- **Backend / Database**: No changes.
