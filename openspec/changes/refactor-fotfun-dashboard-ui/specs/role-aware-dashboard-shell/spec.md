# Spec Delta

## Purpose

Defines role-scoped dashboard navigation, header chrome, unified `/dashboard` home behavior, and multi-level breadcrumbs so Admins operate in a focused console while Users and Guests experience a gaming hub.

## ADDED Requirements

### Requirement: Role-scoped dashboard header
The dashboard header SHALL render role-appropriate controls and MUST exclude player progression chrome (stamina, level, coins, XP) and player-progress API calls for Admin users.

#### Scenario: Admin views dashboard header
- **WHEN** an authenticated user with role `admin` loads any dashboard page
- **THEN** the header displays sidebar toggle, breadcrumbs, theme toggle, language switcher, and admin profile menu
- **AND** stamina, level, coins, XP, team, and packs widgets are not rendered and player progress is not fetched

#### Scenario: User or guest views dashboard header
- **WHEN** an authenticated user with role `user` or `guest` loads any dashboard page
- **THEN** the header displays sidebar toggle, game progression badges (stamina, level, coins, XP), theme toggle, language switcher, and user profile menu

### Requirement: Unified role-resolved dashboard home
The `/dashboard` route SHALL serve as the single entry point for all authenticated roles and render role-appropriate home content without redirecting to separate top-level home URLs.

#### Scenario: Admin navigates to /dashboard
- **WHEN** an Admin navigates to `/dashboard`
- **THEN** the page renders the Admin Overview with operational KPI cards, activity visualization, and recent system/scraper status rather than an empty grid

#### Scenario: User or guest navigates to /dashboard
- **WHEN** a User or Guest navigates to `/dashboard`
- **THEN** the page renders the User Gaming Hub with Daily Challenge, Quick Play game cards, My Team & Packs highlights, and recent match history

### Requirement: Multi-level role-aware breadcrumbs
Dashboard pages SHALL support multi-level breadcrumb trails whose root link resolves to `/dashboard` and respects both Light/Dark themes and RTL layout direction.

#### Scenario: Navigating to a nested entity details page
- **WHEN** an Admin opens a player details page (e.g., `Lionel Messi`)
- **THEN** the breadcrumb displays `Dashboard / Players / Lionel Messi` with clickable ancestor links and RTL-aware chevron direction
