# Tasks

## 1. Stitch UI Design System & Mockups

- [x] 1.1 Generate Stitch UI mockups for the redesigned Admin Data Table (toolbar, searchable filter panel, active filter chips, cached Columns popover, merged entity cells, health % badges, and icon actions) and verify the Stitch screens are saved and reviewed
- [x] 1.2 Generate Stitch UI mockups for the unified Create/Edit `EntityFormModal`, the `QuickScrapeModal`, and the merged **Scraper & Data Health Hub**, and verify layout and dark glassmorphic tokens align with the Admin Table

## 2. Backend Entity Health, Coverage & Targeted Scraping

- [x] 2.1 Implement `EntityHealthCalculator` (or extend `DataHealthService`) to compute per-entity `health_score`, `health_status`, and coverage fields for Competitions (`seasons_count`, `min_season_year`, `max_season_year`, `teams_count`, `has_current_standings`), Teams (`squad_count`, `has_manager`, `standings_seasons_count`), and Players (`career_seasons_count`, `transfers_count`), and verify unit tests pass via `php artisan test --filter=EntityHealth`
- [x] 2.2 Attach SQL aggregate counts/subqueries and `health_status` query filtering to `CompetitionService`, `TeamService`, `PlayerService`, their filter requests, and API Resources (`CompetitionResource`, `TeamResource`, `PlayerResource`), and verify Pest feature tests pass for paginated responses and `health_status` filtering
- [x] 2.3 Extend `AdminDataHealthController::triggerTargetedUpdate` to accept optional `start_year`, `end_year`, and `auto_sync` parameters (preserving `season_year` backwards compatibility and validating `start_year <= end_year`), and verify Pest feature tests pass via `php artisan test --filter=AdminDataHealth`

## 3. Shared Frontend Table, Health Badges & Modals

- [x] 3.1 Refactor `GenericTable.tsx` to match the Stitch design and add `tableId`-keyed `localStorage` column visibility persistence (`defaultHidden`, `locked`, Columns popover with "Reset to Default"), searchable select filters, and dismissible active filter chips; verify `npm run build` succeeds and column persistence works across page reloads
- [x] 3.2 Create reusable `HealthScoreBadge` (percentage ring/bar + freshness status pill + tooltip) and `CoverageMetricCell` components, plus update TypeScript models (`types/models/core.ts`) and RTK Query APIs (`competitions.api.ts`, `teams.api.ts`, `players.api.ts`, `dataHealth.api.ts`) for health/coverage fields and range-based targeted updates; verify TypeScript typecheck passes (`npx tsc --noEmit`)
- [x] 3.3 Refactor `components/ui/Modals/index.tsx` and build the shared Stitch-designed `EntityFormModal` (Create/Edit modes, grouped sections, live image URL preview, API validation error display) and `QuickScrapeModal` (entity header, scope pills, year/range inputs defaulting to current season, auto-sync toggle, toast with Scraper Hub link); verify `npm run build` passes

## 4. Core Entity Tables & Unified Modals Migration

- [x] 4.1 Refactor Competitions (`CompetitionsTableConfig.tsx`, `Competitions/index.tsx`, and unified `CompetitionFormModal.tsx` replacing `AddCompetitionModal.tsx`) with merged Competition cell, scraped years + teams coverage, Health % + `health_status` filter, and inline Quick Scrape + Edit modal actions; verify in browser that listing, filtering, column caching, creating, editing, and scraping work cleanly
- [x] 4.2 Refactor Teams (`TeamsTableConfig.tsx`, `Teams/index.tsx`, and unified `TeamFormModal.tsx`) with merged Team cell, Competition cell, Squad & Staff coverage, Health % + `health_status` filter, and inline Quick Scrape + Edit modal actions; verify in browser and ensure TypeScript build passes
- [x] 4.3 Refactor Players (`PlayersTableConfig.tsx`, `Players/index.tsx`, and unified `PlayerFormModal.tsx`) with merged Player cell (avatar, name, flag, position), Club cell, Value & Rating cell, Health % + `health_status` filter, and inline Quick Scrape + Edit modal actions; verify in browser and ensure TypeScript build passes
- [x] 4.4 Refactor Managers and Seasons (`ManagersTableConfig.tsx`, `seasonTableConfig.tsx`, index pages, and unified `ManagerFormModal.tsx` / `SeasonFormModal.tsx`) with merged identity cells, cached column visibility, and modal-based Create/Edit; verify in browser and ensure `npm run build` succeeds

## 5. Merged Scraper & Data Health Hub

- [x] 5.1 Integrate global Data Health KPI cards (styled in the Stitch dark glassmorphic theme) into `AdminScraperPage` (`/dashboard/admin/scraper`), remove the duplicate Competitions health table and `AdminDataHealthPage`, update `SidebarAdminRoutes` to remove the duplicate `Data Health & Sync` item, and redirect `/dashboard/admin/data-health` to `/dashboard/admin/scraper`; verify navigation and redirect in browser
- [x] 5.2 Run full backend test suite (`php artisan test`) and production frontend build (`npm run build`) to verify end-to-end integration with zero regressions

## Workflow follow-up

- Archive the change (`openspec archive`) after implementation and verification are complete.
