# Design

## Context

See `proposal.md` for motivation and scope. Currently:
- Admin entity tables use a shared `GenericTable` (`resources/js/components/ui/Tables/GenericTable.tsx`) that renders all configured columns with no visibility persistence, uses inline row cell editing (`editRender`), and lacks searchable select filters.
- Entity creation uses ad-hoc per-page modals (`AddCompetitionModal.tsx`, `AddTeamModal.tsx`, `AddPlayerModal.tsx`, etc.) that bypass the shared `components/ui/Modals/index.tsx` wrapper.
- Scraping and data health are split across `AdminScraperPage` (`/dashboard/admin/scraper`, dark glass theme) and `AdminDataHealthPage` (`/dashboard/admin/data-health`, mismatched light theme with a duplicate competitions table).
- Backend Core list endpoints (`CompetitionController::index`, `TeamController::index`, `PlayerController::index`) return paginated Eloquent resources without per-row health scores or scraped coverage counters, whereas `AdminDataHealthController::triggerTargetedUpdate` already dispatches targeted jobs for `competition`, `team`, and `player`.

## Goals / Non-Goals

**Goals:**
- Establish a Stitch-designed visual system for admin tables, filter/column toolbars, health indicators, unified Create/Edit modals, Quick Scrape modal, and the merged Scraper & Data Health Hub.
- Keep Core list queries fast by computing per-entity health and coverage with SQL aggregates (`withCount` / subqueries) rather than per-row queries.
- Eliminate inline cell editing on Core tables in favor of a single Create/Edit modal pattern so merged and hidden columns never break editing.
- Preserve backwards compatibility for `/dashboard/admin/data-health` (redirect) and `season_year` on `triggerTargetedUpdate`.

**Non-Goals:**
- Changing the underlying Python FootballDB scraper CLI protocol or Reverb event format.
- Migrating non-Core tables (`Areas`, `Games`, `Packs`) to merged columns or `EntityFormModal` in this change (they inherit `GenericTable` shell upgrades automatically).
- Persisting column preferences in PostgreSQL user settings — `localStorage` per browser is sufficient for admin UI preferences.

## Decisions

### 1. Stitch-First Design Pass Before Frontend Implementation
- **Decision:** Generate Stitch UI mockups (using the project's `design` skill / Stitch MCP) for (a) Admin Table + Toolbar + Health Badges, (b) Unified Create/Edit Entity Form Modal, (c) Quick Scrape Modal, and (d) Merged Scraper & Data Health Hub, then translate those tokens/layouts into React + Tailwind components.
- **Rationale:** Ensures visual consistency across the dark glassmorphic admin panel and eliminates the light/dark theme drift currently seen in `AdminDataHealthPage`.
- **Alternative Considered:** Styling ad-hoc in Tailwind without mockups — rejected because the user explicitly requested a Stitch-driven table and modal design refactor.

### 2. `GenericTable` Column Visibility & Caching via `tableId`
- **Decision:** Extend `TableColumn<T>` with optional `defaultHidden?: boolean` and `locked?: boolean` (for primary identity columns). Add optional `tableId?: string` to `GenericTableProps<T>`. When `tableId` is provided, store visible column keys in `localStorage` under `fg_admin_table_cols_v1:<tableId>`, reconciling gracefully when columns are added or removed in code (new non-defaultHidden columns appear automatically; removed keys are ignored).
- **Rationale:** Zero backend schema overhead, instant load, and safe against schema evolution when table configs change.
- **Alternative Considered:** Storing preferences in `user_settings` JSON in Postgres — rejected as unnecessary API latency and coupling for purely local UI column toggles.

### 3. Searchable Filters & Active Filter Chips in `GenericTable`
- **Decision:** Align `GenericTable`'s `FilterGroupConfig` with `GenericDataGrid`'s searchable select contract (`searchable?: boolean`, `isLoading?: boolean`, `onSearch?: (q: string) => void`) and render applied filters as dismissible chips below the toolbar.
- **Rationale:** `Competitions/index.tsx` already passes `searchable` and `onSearch` for Country filtering, which `GenericTable` currently ignores. Fixing this unlocks fast filtering on large lookup lists (Countries, Competitions, Teams) plus a standard `health_status` radio/select filter.

### 4. Per-Entity Health `%` & Coverage Computed via SQL Subqueries
- **Decision:** Add a dedicated `EntityHealthCalculator` helper (or methods on `DataHealthService`) used by `CompetitionService`, `TeamService`, and `PlayerService` list queries and their corresponding API Resources (`CompetitionResource`, `TeamResource`, `PlayerResource`).
  - **Competitions** (weighted 0–100):
    - Metadata complete (`img_src`, `slug`, `country_id`, `tier` — 5 pts each): **20%**
    - Current season standings present (latest season or current year has standings > 0): **35%**
    - Historical depth (`min(seasons_count, 5) / 5 * 25`): **25%**
    - Teams populated (`current_teams_count > 0`): **20%**
    - Coverage fields: `seasons_count`, `min_season_year`, `max_season_year`, `teams_count`, `has_current_standings`.
  - **Teams** (weighted 0–100):
    - Metadata complete (`img_src`, `slug`, `country_id`, `current_competition_id`): **25%**
    - Squad populated (`min(squad_count, 15) / 15 * 40`): **40%**
    - Manager assigned (`has_manager`): **15%**
    - Standings history (`standings_seasons_count > 0`): **20%**
  - **Players** (weighted 0–100):
    - Core bio (`img_src`, `date_of_birth`, `position`, `country_id`): **35%**
    - Physical & valuation (`height_cm`/`weight_kg`, `preferred_foot`, `rating`/`market_value`): **25%**
    - Career data (`career_seasons_count > 0` or `career_summaries_count > 0` or `team_periods_count > 0`): **40%**
  - **Freshness Status (`health_status`)**:
    - `missing`: zero core scraped data (e.g., competition with 0 standings & 0 teams; team with 0 squad & 0 standings; player with 0 career & incomplete bio)
    - `up_to_date`: has current data and `updated_at >= now()->subDays(7)`
    - `needs_refresh`: has data and `updated_at` between 7 and 30 days ago
    - `stale`: has data and `updated_at < now()->subDays(30)` (or `updated_at` null)
- **Rationale:** Transparent, deterministic formulas backed by `withCount` / `selectSub` aggregates avoid N+1 queries and let `health_status` be filtered in SQL before pagination.
- **Alternative Considered:** Computing health in a separate `/data-health/*` endpoint and joining on the frontend — rejected because pagination and server-side filtering by `health_status` would break.

### 5. Unified `EntityFormModal` Replacing Inline Editing
- **Decision:** Create a reusable `EntityFormModal` built on top of a refactored `components/ui/Modals/index.tsx` (matching the Stitch design). Each Core entity (`Competitions`, `Teams`, `Players`, `Managers`, `Seasons`) gets one `<Entity>FormModal` component accepting `mode: 'create' | 'edit'` and `initialData?: Entity`. Remove `editRender` and `isEditAction` usage from Core table configs.
- **Rationale:** Inline cell editing cannot cleanly edit fields inside merged cells (`Logo + Name + Country`) or hidden columns. A unified Create/Edit modal halves duplicated form code and gives room for grouped sections, validation messages, and live image previews.

### 6. Quick Scrape Modal & Targeted Update Range Support
- **Decision:** Add a shared `QuickScrapeModal` component (`resources/js/components/ui/Modals/QuickScrapeModal.tsx`) invoked from row actions on Competitions, Teams, and Players. Extend `AdminDataHealthController::triggerTargetedUpdate` to accept optional `start_year`, `end_year`, and `auto_sync` (falling back to `season_year` -> current year when omitted).
  - For `competition` + `standings` or `all` with `start_year < end_year`, dispatch in `bulk` or range-capable mode for that single competition so multi-year league backfills work directly from the Leagues table.
- **Rationale:** Gives admins 1-click default ("Update Current Season") and full historical range control without leaving the entity table.

### 7. Merging Data Health into Scraper Hub
- **Decision:** Integrate the 4 global KPI cards (styled in the dark glassmorphic theme) into the top of `AdminScraperPage` (`/dashboard/admin/scraper`), remove the duplicate Competitions table from `DataHealth`, remove the `Data Health & Sync` item from `SidebarAdminRoutes`, and add a `<Navigate to="/dashboard/admin/scraper" replace />` route for `/dashboard/admin/data-health`.
- **Rationale:** One hub for global health + job orchestration; Core tables for per-entity health + targeted scraping.

## Risks / Trade-offs

- **[SQL performance on large Players table]** -> Computing multiple `withCount` subqueries on a paginated Players list (8–20 rows per page) is fast when filtering/sorting uses indexed columns, but filtering by `health_status` across tens of thousands of players could scan without care. **Mitigation:** Keep `health_status` SQL predicates simple (indexed `updated_at` + `whereExists`/`whereDoesntHave` on indexed foreign keys like `player_season_stats.player_id`, `teams.current_competition_id`) and verify with query timing tests.
- **[Backwards compatibility for non-Core tables]** -> Existing non-Core tables (`Areas`, `Games`, `Packs`) still use `GenericTable` with `editRender`. **Mitigation:** Keep `editRender` and `isEditAction` supported in `GenericTable` (non-breaking), while Core tables opt into modal-based editing via `onClick`.
- **[Stale cached columns in `localStorage`]** -> If column keys change during development, cached arrays might hide new columns. **Mitigation:** Version the storage key (`fg_admin_table_cols_v1:<tableId>`) and store *overrides* or reconcile against current column definitions on load.
