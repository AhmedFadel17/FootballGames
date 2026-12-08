# Design

## Context

See [proposal.md](./proposal.md) for motivation and capability scope.

The scraper ecosystem spans two sibling repositories on the local Windows host:
- **`d:\Projects\FootballGames`** (Laravel 12 + PostgreSQL 17 + Redis Queue + Reverb WebSockets + React 18 Admin Dashboard).
- **`d:\Projects\FootballDB`** (Python 3.13 CLI runner, BeSoccer HTML/AJAX scrapers, and formatters under `output/`).

Key constraints observed in the current codebase:
- `ExecuteScraperJob` spawns `python -m cli.runner --json-events` via `proc_open` with `SCRAPER_PROJECT_PATH` defaulting to `base_path('../FootballDB')`, without `config/scraper.php` or pre-flight validation.
- `DataIngestionService::getFormattedJson()` currently checks `storage/app/public/data/*.json` before `FootballDB/output/formatted/*.json`. Because legacy August 2026 bulk files exist in `storage/app/public/data/` (including a 48 MB `players.json`, 95 MB `all_transfers.json`, and 950 MB `all_careers.json`), newly formatted `FootballDB` outputs are silently shadowed.
- `halaxa/json-machine` (`JsonMachine\Items`) is already installed in Laravel (used in `PlayerCareersSeeder`) and enables bounded-memory streaming of multi-hundred-MB JSON artifacts.
- `AdminScraperController::syncToDatabase()` currently executes `syncAll()` synchronously inside an HTTP POST request.
- `AdminDataHealthController::triggerTargetedUpdate()` dispatches `mode=specific` with `target_type=standings`, `squad`, or `stats`, which either no-op or crash `cli/runner.py` argparse.
- `Admin/Scraper/index.tsx` listens on `window.Echo.channel('admin-scraper')` without calling `connectEcho(token)`, leaving live Reverb updates inactive unless another WebSocket view was visited first.

## Goals / Non-Goals

**Goals:**
- Ensure every target (`standings`, `team`, `player`, `transfers`, `competition`, `team_honours`, `all`) works cleanly end-to-end across `specific`, `bulk`, `format`, and `sync` flows.
- Guarantee fresh `FootballDB/output/formatted/` files are always ingested into all 11 core PostgreSQL tables idempotently without HTTP timeouts or PHP OOM failures.
- Provide deterministic local Windows runtime diagnostics, real subprocess cancellation, accurate `records_scraped` / `sync_summary` tracking, and live Reverb updates on the Admin Scraper page.
- Establish automated offline E2E contract tests (Laravel + real Python CLI + PostgreSQL) and an opt-in live BeSoccer selector smoke-test suite.

**Non-Goals:**
- Building a separate HTTP microservice or Docker/Sail cross-container bridge for `FootballDB` (local Windows `proc_open` is the target runtime).
- Replacing BeSoccer as the upstream data source or bypassing anti-bot protections.
- Rewriting legacy numbered scripts (`scrapers/1_*.py` .. `8_*.py`, `formatters/1_*.py` .. `6_*.py`); all admin-connected execution standardizes on `cli/runner.py`, the modular `scrapers/*.py`, and `formatters/*.py`.

## Decisions

### 1. Explicit `config/scraper.php` + Pre-flight Health Endpoint (`GET /api/v1/scraper/health`)
- **Decision**: Move `env('SCRAPER_PROJECT_PATH')` and `env('SCRAPER_PYTHON_PATH')` into a cache-safe `config/scraper.php` (also configuring `formatted_dir`, `allow_legacy_fallback`, `process_timeout`, and `default_seasons`). Expose `GET /api/v1/scraper/health` to verify: project directory existence, `competitions_registry.json` parseability, Python binary execution (`--version`), key Python imports (`bs4`, `requests`, `cli.runner`), formatted directory writability, and recent queue connectivity.
- **Alternative considered**: Failing lazily inside `ExecuteScraperJob`. Rejected because misconfigured paths/binaries currently fail asynchronously in the background with opaque `proc_open` errors.

### 2. Complete `cli/runner.py` Mode/Target Matrix and Canonical Formatted Outputs
- **Decision**: Standardize `cli/runner.py` arguments and handlers across all modes and targets:
  - `specific`:
    - `player` (`--slug`): `scrape_player_career` → `output/careers/{slug}.json`
    - `team` (`--slug`, `--competition`, `--end-year`): `scrape_squad` → `output/squads/{comp}/{slug}/{slug}_{year}.json`
    - `standings` (`--competition` or `--slug`, `--end-year`): `scrape_standings` → `output/teams/{comp}/{comp}_{year}.json`
    - `transfers` (`--slug`): `scrape_player_transfers` → `output/transfers/players/{slug}.json` (new helper `player_transfers_file(slug)`)
    - `competition` (`--slug` or `--competition`): `scrape_competition_metadata` → `output/competitions_details/{slug}.json`
    - `team_honours` (`--slug`): `scrape_team_honours` → `output/team_honours/{slug}.json`
  - `bulk`:
    - `standings`: all selected competitions × seasons → `output/teams/...`
    - `team`: resolves team slugs from `output/teams/{comp}/{comp}_{year}.json` and runs `scrape_squad` per team/season
    - `player`: resolves player slugs from `output/squads/{comp}/**/*.json` and runs `scrape_player_career`
    - `transfers`: resolves player slugs from squads/careers and runs `scrape_player_transfers`
    - `competition`: runs `scrape_competition_metadata` for selected competitions
    - `team_honours`: runs `scrape_team_honours` for teams in selected competitions
    - `all`: runs `competition` → `standings` → `team` → `player` → `transfers` → `team_honours` in dependency order
  - `format`: runs `FormatterPipeline.run_all()` (or scoped formatter by `--target`).
- **Formatters**:
  - Update `PlayerFormatter` to merge `output/careers/*.json` (bio, `date_of_birth`, `height_cm`, `weight_kg`, `preferred_foot`, `rating`, `market_value`, `country_code`) with squad-derived players so a `specific` player scrape always updates `output/formatted/players.json`.
  - Add modular formatters wired into `FormatterPipeline`:
    - `CareerFormatter` → `output/formatted/careers.json` (club season stats, career summaries, and national career entries normalized per player slug).
    - `TransferFormatter` → `output/formatted/transfers.json` (normalized dates, fees, transfer types, free-agent flags, and derived player team periods from `output/transfers/**`).
    - `MetadataFormatter` → `output/formatted/competitions.json` and `output/formatted/team_honours.json` (normalized competition metadata + team trophy winning seasons).
- **Alternative considered**: Keeping separate legacy `formatters/1_*.py` scripts. Rejected because `cli/runner.py` invokes `FormatterPipeline`, and splitting formatting logic creates schema drift.

### 3. Flip Formatted Artifact Resolution Precedence & Support Scoped Sync
- **Decision**: Change `DataIngestionService::resolveFormattedPath(string $filename)` to check `config('scraper.project_path') . '/output/formatted/' . $filename` **first**, falling back to `storage/app/public/data/{$filename}` only when the scraper formatted file does not exist and `config('scraper.allow_legacy_fallback', false)` is enabled.
- Add `DataIngestionService::syncTarget(?string $targetType, ?string $identifier = null)` so `auto_sync` after a `specific` scrape only syncs the affected entity family (e.g., `player` syncs players + careers for that slug; `team` syncs teams + players + managers + periods; `standings` syncs teams + standings; `transfers` syncs transfers + player team periods; `competition` syncs competitions; `team_honours` syncs `competition_seasons.winner_team_id`), while manual full sync (`syncAll()`) syncs all tables in foreign-key dependency order:
  1. `competitions`
  2. `teams`
  3. `players`
  4. `managers`
  5. `standings` (and `competition_seasons`)
  6. `player_season_stats` & `player_career_summaries` (including national careers)
  7. `transfers`
  8. `player_team_periods` & `manager_team_periods` (+ `current_team_id` refresh)
  9. `team_honours` (`competition_seasons.winner_team_id`)
- **Alternative considered**: Copying formatted files from `FootballDB` into `storage/app/public/data/` after every scrape. Rejected because duplicating 950 MB files on Windows wastes disk I/O and creates two diverging copies of truth.

### 4. Asynchronous Streaming Sync (`SyncScraperDataJob` + `JsonMachine\Items`)
- **Decision**:
  - Change `POST /api/v1/scraper/sync` to create a `ScrapingJob` (`mode = 'sync'`, `target_type = $request->target_type ?? 'all'`) and dispatch `SyncScraperDataJob`, returning HTTP 202 with `{ message, job }`.
  - Stream large JSON arrays (`players.json`, `careers.json`, `transfers.json`) via `JsonMachine\Items::fromFile(..., ['decoder' => new ExtJsonDecoder(true)])` in chunks of 500–1000 rows inside per-chunk transactions.
  - Persist per-entity sync counts in a new JSON column `sync_summary` on `scraping_jobs` and broadcast `ScraperProgressUpdated` events as each table finishes.
  - Fix `Manager` ingestion by removing non-fillable `nationality` or resolving `country_id` consistently (and verify `Manager` model/migration columns so no attribute is silently dropped).
- **Alternative considered**: Keeping `POST /api/v1/scraper/sync` synchronous with higher `max_execution_time`. Rejected because full syncs on 48 MB–950 MB datasets will still stall PHP-FPM / dev server workers and give zero progress feedback.

### 5. Real Subprocess Cancellation & `records_scraped` Persistence
- **Decision**:
  - Add nullable `process_pid` (integer) and `sync_summary` (json) columns to `scraping_jobs`.
  - In `ExecuteScraperJob`, immediately persist `proc_get_status($process)['pid']` to `scraping_jobs.process_pid`.
  - In `AdminScraperController::cancel()`, if `process_pid` is present and the job is `running`, execute `taskkill /F /T /PID {$pid}` on Windows (`PHP_OS_FAMILY === 'Windows'`) or `posix_kill($pid, SIGTERM)` on POSIX, then set `status = 'cancelled'`, `stage = 'cancelled'`.
  - In `ExecuteScraperJob`: check `status === 'cancelled'` before starting (for pending cancellations) and refresh the model before final status write so a cancelled job is never overwritten to `completed` or `failed`. Also parse `records_scraped` from the `__JSON_EVENT__` `complete` event `data.records_scraped` and persist it to `scraping_jobs.records_scraped`.
- **Alternative considered**: Polling a cancel file from Python. Rejected as insufficient if Python is blocked on a network request; OS process tree termination guarantees prompt stoppage on Windows.

### 6. Unified Contract for Admin UI & `AdminDataHealthController`
- **Decision**:
  - Align `AdminDataHealthController::triggerTargetedUpdate()` with `cli/runner.py`:
    - `entity_type = 'competition'` + `target_data in ('all', 'standings')` → `mode: 'specific', target_type: 'standings', competition: $compKey`
    - `entity_type = 'competition'` + `target_data = 'metadata'` → `mode: 'specific', target_type: 'competition', slug: $comp->slug`
    - `entity_type = 'competition'` + `target_data = 'squad'` → `mode: 'bulk', target_type: 'team', competition: $compKey`
    - `entity_type = 'team'` → `mode: 'specific', target_type: 'team', slug: $team->slug, competition: $compKey`
    - `entity_type = 'player'` + `target_data = 'transfers'` → `mode: 'specific', target_type: 'transfers', slug: $player->slug`
    - `entity_type = 'player'` + `target_data in ('all', 'stats')` → `mode: 'specific', target_type: 'player', slug: $player->slug`
  - Update `Admin/Scraper/index.tsx`:
    - Call `connectEcho(token)` on mount (reusing `store.auth.token`) before subscribing to `admin-scraper`.
    - Reset `selectedFields` to sensible defaults whenever `targetType` changes.
    - In `specific` mode, pass `end_year: startYear` so single-season scrapes target the displayed year.
    - Expose `format` mode and `competition` / `team_honours` / `all` targets, render a Runtime Health banner from `GET /api/v1/scraper/health`, and update `SyncDatabasePanel` to track the queued `SyncScraperDataJob` and display all synced table counts from `sync_summary`.

### 7. Two-Tier End-to-End Verification Suite
- **Decision**:
  - **Tier 1 — Automated Offline E2E Tests (CI-safe)**:
    - `FootballDB`: Expand `tests/test_cli_runner.py` and `tests/test_formatters.py` to verify every mode/target combination (`specific` + `bulk` + `format`) and every new formatter output schema.
    - `FootballGames`: Add a real integration test (without `Queue::fake()`) that invokes `ExecuteScraperJob` against `python -m cli.runner --mode format` (and fixture-backed scrape output) and verifies `DataIngestionService` populates all 11 PostgreSQL tables idempotently, plus tests for `/scraper/health`, `/scraper/cancel`, `/scraper/sync` async dispatch, and `/data-health/trigger-update` mappings.
  - **Tier 2 — Opt-in Live BeSoccer Verification (`pytest -m live`)**:
    - Add `FootballDB/tests/test_live_smoke.py` marked `@pytest.mark.live` (excluded from default `pytest` runs, executed explicitly via `python -m pytest -m live -v`) that hits real BeSoccer pages for 1 reference competition (`premier_league`, current season), 1 team (`manchester-city-fc`), and 1 player (`e-haaland-326208`), asserting every scraper method (`standings`, `squad`, `player_career`, `transfers`, `competition_metadata`, `team_honours`) returns non-empty, schema-valid records and runs cleanly through `FormatterPipeline`.

## Risks / Trade-offs

- **BeSoccer rate limiting / Cloudflare blocking during live smoke or bulk scrapes** → Mitigation: Keep live smoke tests opt-in (`-m live`) against a minimal 1-entity reference set, preserve `MIN_DELAY`/`MAX_DELAY` rate limiting and checkpointing, and support `--playwright` fallback flag in `config/scraper.php` if BeSoccer challenges `requests`.
- **Large bulk sync memory/runtime (up to 950 MB `careers.json`)** → Mitigation: Always stream large JSON files via `JsonMachine\Items`, process in 500–1000 row chunks with `DB::disableQueryLog()`, and run syncs on the queue with `timeout = 3600` rather than inside HTTP requests.
- **Entity lookup misses when scraping an entity whose parent (country/competition/team) isn't seeded yet** → Mitigation: Run full sync in strict FK dependency order (`competitions` → `teams` → `players` → `managers` → `standings` → `careers` → `transfers` → `periods` → `honours`) and report `skipped` counts per entity in `sync_summary` so missing references are immediately visible rather than silent.
- **Windows `taskkill` permission or PID reuse edge cases** → Mitigation: Clear `process_pid` as soon as `proc_close` completes, check `status === 'running'` before invoking `taskkill`, and guard against errors if the process already exited.

## Migration Plan

1. Add a single non-destructive Laravel migration adding `process_pid` (nullable integer) and `sync_summary` (nullable json) to `scraping_jobs`.
2. Add `config/scraper.php` and document `SCRAPER_PROJECT_PATH`, `SCRAPER_PYTHON_PATH`, and `SCRAPER_ALLOW_LEGACY_FALLBACK=false` in `.env.example` (and local `.env`).
3. Rollback is safe: `php artisan migrate:rollback --step=1` drops the two nullable columns without affecting existing football data tables.
