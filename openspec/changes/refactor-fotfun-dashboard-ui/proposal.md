# Proposal

## Why

The current dashboard renders identical gaming chrome (stamina, level, coins, XP) for Admins and Users, hardcodes dark-only backgrounds that break Light Mode, mixes legacy purple/cyan accents with the FotFun logo palette, leaves the Admin `/dashboard` home empty, and uses inconsistent buttons, static 2-level breadcrumbs, and non-uniform details pages. Refactoring the dashboard shell and design system now aligns the UI with the **FotFun** brand (approved in Stitch project `15458027695200139635`) and gives Admins a clean operational console while keeping Users/Guests in a cohesive gaming hub.

## What Changes

- **Role-Aware Dashboard Shell & Header**: Keep a single shared shell (`DashboardLayout`) and unified `/dashboard` route (`DashboardHomeByRole`), while gating role-specific UI:
  - **Admin Header**: Clean operational bar with sidebar toggle, multi-level breadcrumbs, theme toggle, language switcher, and admin profile menu. Removes stamina, level, coins, XP, team, and packs widgets and skips `useGetMyProgressQuery()` for admins.
  - **User / Guest Header**: Retains game progression pills (stamina, level, coins, XP), theme toggle, language switcher, and profile menu.
  - **Admin Home (`/dashboard`)**: Populate the currently empty `pages/Admin/Home/index.tsx` with operational KPI cards, activity chart, and recent scraper/system status.
- **FotFun Branding & Theme System (Light + Dark)**:
  - Standardize brand name to **FotFun** (replacing "Football Games" / "FootballGames" in UI, env defaults, and i18n).
  - Align all dashboard surfaces, borders, and accents to the FotFun logo palette (Gold `#FFD700` -> Vibrant Orange `#FF7700` -> Crimson `#E60023` on Deep Navy dark surfaces `#0B1326`/`#131B2E`/`#171F33` and Slate light surfaces `#F8FAFC`/`#FFFFFF`). Purge legacy purple/cyan accents and fix dark-only classes in `DashboardLayout`, `Sidebar`, and `Navbar`.
- **Multi-Level Breadcrumbs**: Refactor `PageBreadCrumb` to accept structured trail items with role-aware root links and full RTL + Light/Dark support.
- **Unified Button System**: Refactor `components/ui/Buttons/` into a consistent set of FotFun-themed variants (Primary orange, Secondary outline/ghost, Danger crimson) with dark/light and disabled/loading states.
- **Entity Details Pages Refactor**: Standardize Admin entity details pages (`PlayerDetails`, `TeamDetails`, `CompetitionDetails`, `CompetitionSeasonDetails`, `ManagerDetails`, `CountryDetails`) with consistent breadcrumbs, hero header, action button bar, and tabbed content sections.

## Capabilities

### New Capabilities
- `role-aware-dashboard-shell`: Role-scoped dashboard header, sidebar, unified `/dashboard` home experience, and multi-level breadcrumbs for Admin vs. User/Guest roles.
- `fotfun-design-system`: FotFun brand identity, Light/Dark mode surface and accent tokens, unified button variants, and standardized entity details page layout.

### Modified Capabilities
<!-- No existing spec requirements are modified; frontend-i18n and rtl-layout remain intact and are respected. -->

## Impact

- **Frontend Layouts & Components**: `resources/js/layouts/DashboardLayout/*`, `resources/js/components/common/PageBreadCrumb.tsx`, `resources/js/components/ui/Buttons/*`, `resources/js/pages/Admin/Home/index.tsx`, and Admin `*Details` pages.
- **Styling & Config**: `tailwind.config.js`, `resources/css/index.css`, `.env.example`, and `resources/js/i18n/locales/{en,ar}/*.json`.
- **Design Reference**: Stitch project `projects/15458027695200139635` ("FotFun Dashboard & Design System", design system `assets/ab0db0807b50438eb471ba5fe53fbfca`).
