# Proposal

## Why

Managing football data in the admin panel is currently fragmented and noisy: scraping and data health are split across two disconnected pages (one of which uses a mismatched light theme and duplicates the Competitions table), while core entity tables display 8–15 raw columns with no visibility controls, no per-row health/coverage indicators, and cramped inline cell editing alongside inconsistent create modals. Consolidating scraping/health and refactoring admin tables and modals with Stitch-designed components will make it immediately obvious which leagues, teams, and players are up-to-date and let admins inspect, filter, edit, or scrape them from one place.

## What Changes

- **Stitch UI Design Pass**: Generate and align Stitch design mockups for the redesigned Admin Data Table, unified Create/Edit Entity Form Modal, Quick Scrape Modal, and merged Scraper & Data Health Hub before frontend implementation.
- **Refactored `GenericTable` Component**:
  - Add cached column visibility controls (persisted in `localStorage` per `tableId`, with default-visible vs. default-hidden columns and a "Reset to Default" action).
  - Upgrade the filter bar to support searchable select filters, active filter chips, and health status filtering.
  - Refresh table visual styling, iconography, and action buttons to match the Stitch design.
- **Merged Columns & Core Entity Table Refactor**:
  - Merge redundant identity columns (e.g., Logo + Name + Abbreviation + Country flag) across Core tables (`Competitions`, `Teams`, `Players`, `Managers`, `Seasons`).
  - Surface per-row **Health %**, **Freshness status badge** (`Up-to-date`, `Needs Refresh`, `Stale`, `Missing`), and **Coverage metrics** (e.g., scraped years count & range like `9 yrs · 2018–2026` + teams count for Competitions; squad & manager coverage for Teams; career/bio coverage for Players).
  - Add an inline **Scrape / Update** action button on Competitions, Teams, and Players rows.
- **Per-Entity Health & Coverage Backend Support**:
  - Extend paginated Core list endpoints (`Competitions`, `Teams`, `Players`) to return computed `health_score` (0–100), `health_status`, and coverage fields (`seasons_count`, `min_season_year`, `max_season_year`, `teams_count`, `has_current_standings`, `squad_count`, `has_manager`, `career_seasons_count`, `transfers_count`) using efficient SQL aggregates (no N+1 queries).
  - Add `health_status` query filtering to Core list endpoints.
  - Extend `AdminDataHealthController::triggerTargetedUpdate` to support optional season ranges (`start_year`, `end_year`) and `auto_sync` options from the Quick Scrape Modal.
- **Unified Create/Edit Modals (`EntityFormModal`)**:
  - Introduce a Stitch-designed shared `EntityFormModal` component (supporting both Create and Edit modes, grouped sections, and live image preview).
  - Replace ad-hoc `Add*Modal` components and inline table cell editing (`editRender`) across Core entities (`Competitions`, `Teams`, `Players`, `Managers`, `Seasons`).
- **Quick Scrape Modal**:
  - Add a compact modal launched from Core table row actions, pre-filled with the selected entity, offering scope selection (`Standings`, `Squads`, `Metadata`, `Full`, `Honours`, `Stats`, `Transfers` per entity type), season/year range (defaulting to current season), and auto-sync toggle.
- **Merged Scraper & Data Health Hub** (**BREAKING** route/navigation consolidation):
  - Merge `AdminDataHealthPage` (`/dashboard/admin/data-health`) into `AdminScraperPage` (`/dashboard/admin/scraper`) as a unified dark-theme **Scraper & Data Health Hub** containing runtime diagnostics, global health KPI cards, bulk/manual scraper launcher, live job progress, DB sync panel, and job history.
  - Remove the duplicate Competitions table from Data Health and remove the separate `Data Health & Sync` sidebar link (redirecting `/dashboard/admin/data-health` to `/dashboard/admin/scraper` for backwards compatibility).

## Capabilities

### New Capabilities
- `admin-data-table`: Configurable admin table shell with merged entity cells, `localStorage`-cached column visibility controls, searchable filters, active filter chips, and icon-driven actions.
- `admin-entity-modals`: Shared Create/Edit modal architecture for admin entities, replacing inline table cell editing and ad-hoc creation modals.
- `entity-data-health`: Per-entity completeness percentage, freshness status, and scraped coverage metrics (including scraped years/seasons for competitions) computed on the backend and filterable in admin list endpoints.
- `admin-scraper-hub`: Consolidated Scraper & Data Health Hub page plus row-level Quick Scrape Modal for targeted entity updates from Core admin tables.

### Modified Capabilities
<!-- None — no existing main specs are defined in openspec/specs/. -->

## Impact

- **Backend**:
  - `app/Services/Core/{Competitions,Teams,Players}/` & `app/Resources/Core/{Competition,Team,Player}Resource.php`
  - `app/Services/DataHealth/DataHealthService.php` & `app/Http/Controllers/Core/AdminDataHealthController.php`
  - Filter request validators (`CompetitionFilterRequest`, `TeamFilterRequest`, `PlayerFilterRequest`)
  - Pest feature tests covering health computation, filtering, and targeted scrape dispatching
- **Frontend**:
  - `resources/js/components/ui/Tables/GenericTable.tsx`
  - `resources/js/components/ui/Modals/` (shared `EntityFormModal`, `QuickScrapeModal`)
  - `resources/js/pages/Admin/Core/{Competitions,Teams,Players,Managers,Seasons}/` (table configs, index pages, Create/Edit modals)
  - `resources/js/pages/Admin/Scraper/` & removal/redirect of `resources/js/pages/Admin/DataHealth/index.tsx`
  - `resources/js/routes/sidebar.tsx` & router config
  - `resources/js/types/models/core.ts` & RTK Query APIs (`dataHealth.api.ts`, `competitions.api.ts`, `teams.api.ts`, `players.api.ts`)
- **Out of Scope**:
  - Migrating custom Create/Edit modals and merged columns for non-Core tables (`Areas`, `Games`, `Packs`) — they automatically inherit the upgraded `GenericTable` shell and can be migrated in a follow-up change.
