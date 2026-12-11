# Design

## Context

See `proposal.md` for motivation. The React + Tailwind dashboard currently shares `DashboardLayout` (`resources/js/layouts/DashboardLayout/`) across Admin, User, and Guest roles, with `/dashboard` already resolving via `DashboardHomeByRole`. Stitch prototypes have been approved in project `projects/15458027695200139635` ("FotFun Dashboard & Design System", design system `assets/ab0db0807b50438eb471ba5fe53fbfca`).

## Goals / Non-Goals

**Goals:**
- Keep a single shared `DashboardLayout` shell with role-aware header/sidebar slots so dark mode, RTL (`dir="rtl"`), and responsive behavior stay centralized.
- Make Light Mode and Dark Mode first-class across `DashboardLayout`, `Sidebar`, `Navbar`, `PageBreadCrumb`, `Buttons`, `Admin/Home`, and Admin `*Details` pages.
- Align all UI tokens to the FotFun logo palette (`#FF7700` primary, `#E60023` secondary/danger, `#FFD700` tertiary/gold; Deep Navy dark surfaces; Slate-50/White light surfaces) and remove legacy purple/cyan classes.
- Populate `pages/Admin/Home/index.tsx` so `/dashboard` is a functional Admin Overview.

**Non-Goals:**
- Redesigning gameplay screens (Bingo, Top List, Guess The Player, Career, Grid) or the Flutter mobile app.
- Adding new backend analytics endpoints unless a lightweight existing endpoint is unavailable (Admin Home will use existing admin counts/health endpoints or clean fallbacks).

## Decisions

1. **Shared Shell with Role-Aware Slots (`Option A`) over Separate Admin/User Layouts**
   - *Rationale*: Both Admin and User/Guest use the collapsible sidebar + sticky topbar pattern. Gating game progression badges and `useGetMyProgressQuery(undefined, { skip: isAdmin })` inside `DashboardLayout/Navbar.tsx` avoids duplicating responsive drawer logic, RTL handling, and theme classes.
   - *Alternative considered*: Separate `AdminLayout` and `UserLayout` components — rejected to avoid drift in dark mode and RTL behavior.

2. **Semantic Light/Dark Surface Classes on `DashboardLayout`**
   - *Rationale*: Replacing hardcoded `bg-dashboard-bg text-white` with `bg-slate-50 text-slate-900 dark:bg-background dark:text-on-surface` fixes Light Mode globally at the shell level. Cards standardize on `bg-white dark:bg-surface-container border border-slate-200 dark:border-white/10`.

3. **Composable `PageBreadCrumb` Trail API**
   - *Rationale*: Extend `PageBreadCrumb` to accept `items?: { label: string; to?: string }[]` (while keeping `pageTitle` backwards-compatible) so nested details pages render `Dashboard / Players / Lionel Messi` with `/dashboard` as root.

4. **Unified Button Component + Thin Aliases**
   - *Rationale*: Consolidate styling into `components/ui/Buttons/Button.tsx` (`variant: 'primary' | 'secondary' | 'danger' | 'ghost'`, `size: 'sm' | 'md' | 'lg'`, `isLoading`) and keep `PrimaryButton`, `SecondaryButton`, `DangerButton` as thin wrappers so existing imports continue working without a risky big-bang rename.

## Risks / Trade-offs

- [Legacy purple/cyan utility classes scattered across pages] -> Audit `resources/css/index.css`, `tailwind.config.js`, and dashboard components systematically; keep legacy token aliases mapped to FotFun colors during transition if any game page still references them.
- [Admin Home KPI data availability] -> Wire to existing admin endpoints where available and gracefully handle loading/empty states so `/dashboard` never renders blank.
