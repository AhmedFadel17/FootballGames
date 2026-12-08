# Tasks

## 1. FootballDB CLI Runner & Output Paths

- [x] 1.1 Add canonical output path helpers in `d:\Projects\FootballDB\scrapers\config.py` (`player_transfers_file`, `competition_metadata_file`, `team_honours_file`, `formatted_careers_file`, `formatted_transfers_file`, `formatted_competitions_file`, `formatted_team_honours_file`) and ensure `ensure_output_dirs()` creates all subdirectories; verify via unit tests in `tests/test_registry.py`
- [x] 1.2 Complete `specific` mode in `d:\Projects\FootballDB\cli\runner.py` to handle all 6 targets (`player`, `team`, `standings`, `transfers`, `competition`, `team_honours`), persist every scraped payload to its checkpoint file, validate required `--slug`/`--competition` arguments (raising non-zero error on missing IDs), and add unit tests in `tests/test_cli_runner.py` covering every specific target and error case
- [x] 1.3 Complete `bulk` mode in `d:\Projects\FootballDB\cli\runner.py` to handle `standings`, `team`, `player`, `transfers`, `competition`, `team_honours`, and `all` (deriving teams/players from registry, standings, and squads in dependency order) with accurate progress events and `records_scraped`/`errors` stats; verify all bulk targets pass in `tests/test_cli_runner.py`

## 2. FootballDB Formatter Pipeline

- [x] 2.1 Update `d:\Projects\FootballDB\formatters\players.py` so `PlayerFormatter.consolidate_all()` merges `output/careers/*.json` (bio, rating, market_value, preferred_foot, height/weight, DOB, country_code) into `output/formatted/players.json` even when no raw squad file exists; verify with new unit tests in `tests/test_formatters.py`
- [x] 2.2 Implement `CareerFormatter` (`formatters/careers.py`), `TransferFormatter` (`formatters/transfers.py`), and `MetadataFormatter` (`formatters/metadata.py`) producing normalized `output/formatted/careers.json`, `transfers.json`, `competitions.json`, and `team_honours.json`, and wire them into `FormatterPipeline.run_all()` and `format_after_scrape()`; verify with `python -m pytest -q` in `d:\Projects\FootballDB`

## 3. Laravel Runtime Config, Health Check, & Job Orchestration

- [x] 3.1 Create `config/scraper.php` (`project_path`, `python_path`, `allow_legacy_fallback`, `process_timeout`, `use_playwright`, `default_seasons`), update `.env.example`, and add migration adding nullable `process_pid` and `sync_summary` columns to `scraping_jobs` plus `ScrapingJob` model casts/fillables; verify `php artisan migrate` succeeds cleanly
- [x] 3.2 Implement `GET /api/v1/scraper/health` in `AdminScraperController` (checking project path, registry JSON, Python version, module imports, formatted dir writability, and queue connection) and expand `GET /api/v1/scraper/config` with all 7 targets (`player`, `team`, `standings`, `transfers`, `competition`, `team_honours`, `all`) and `format` mode; verify with feature tests in `tests/Feature/AdminScraperApiTest.php`
- [x] 3.3 Update `ExecuteScraperJob` and `AdminScraperController::cancel()` to store `process_pid`, kill running process trees (`taskkill /F /T /PID` on Windows, `posix_kill` on POSIX), skip already-cancelled pending jobs, preserve `cancelled` terminal state, and persist `records_scraped` from `__JSON_EVENT__` completion payloads; verify with feature tests in `tests/Feature/AdminScraperApiTest.php`
- [x] 3.4 Fix `AdminDataHealthController::triggerTargetedUpdate()` target/mode mapping for `competition`, `team`, and `player` so every dispatched job matches `cli/runner.py` arguments (returning 422 on invalid combinations); verify with feature tests in `tests/Feature/DataHealthServiceTest.php`

## 4. PostgreSQL Data Ingestion & Async Sync

- [x] 4.1 Refactor `DataIngestionService::resolveFormattedPath()` to prioritize `config('scraper.project_path')/output/formatted/` over `storage/app/public/data/` (gating legacy fallback behind `config('scraper.allow_legacy_fallback')`), fix `Manager` attribute mapping, and add unit/feature tests proving fresh scraper output overrides stale public storage files in `tests/Feature/DataIngestionTest.php`
- [x] 4.2 Expand `DataIngestionService` with streaming (`JsonMachine\Items`) chunked idempotent upserts for `competitions`, `player_season_stats`, `player_career_summaries` (club + national), `transfers`, `player_team_periods`, `manager_team_periods` (+ `current_team_id` refresh), and `team_honours` (`competition_seasons.winner_team_id`), plus scoped `syncTarget($targetType, $identifier)` and `skipped` diagnostics; verify idempotency and double-run row count invariance in `tests/Feature/DataIngestionTest.php`
- [x] 4.3 Create queued `SyncScraperDataJob` and update `POST /api/v1/scraper/sync` (and `ExecuteScraperJob` `auto_sync`) to dispatch async sync with live `ScraperProgressUpdated` events and persisted `sync_summary` on `scraping_jobs`; verify HTTP 202 response and persisted `sync_summary` in `tests/Feature/AdminScraperApiTest.php`

## 5. Admin Scraper Dashboard UI

- [x] 5.1 Update `resources/js/store/apis/core/scraper.api.ts` with `useGetScraperHealthQuery`, updated `ScrapingJobItem` (`process_pid`, `sync_summary`), `format`/`sync` modes, and async `syncScraperDatabase` response shape; verify TypeScript compilation passes (`npx tsc --noEmit`)
- [x] 5.2 Update `resources/js/pages/Admin/Scraper/index.tsx` to initialize `connectEcho(token)` on mount, display the Runtime Health status banner, expose `format` mode and `competition`/`team_honours`/`all` targets, reset `selectedFields` on target change, and pass `end_year = startYear` in `specific` mode; verify frontend build succeeds (`npm run build`)
- [x] 5.3 Update `JobProgressCard.tsx`, `SyncDatabasePanel.tsx`, and `JobHistoryTable.tsx` to display async sync job progress, all 11 entity counts from `sync_summary`, `records_scraped`, and accurate `cancelled` state after Cancel Task; verify UI builds cleanly without warnings or type errors

## 6. Cross-System E2E & Live Verification

- [x] 6.1 Add an offline cross-system integration test in `d:\Projects\FootballGames\tests\Feature\ScraperEndToEndTest.php` (without `Queue::fake()`) that runs `ExecuteScraperJob` against real `python -m cli.runner --mode format` on fixture raw files and verifies every table in PostgreSQL is populated and idempotent via `php artisan test --filter=Scraper`
- [ ] 6.2 Add opt-in live BeSoccer smoke suite in `d:\Projects\FootballDB\tests\test_live_smoke.py` (`@pytest.mark.live`, configured in `pytest.ini` so default `pytest` skips it) verifying live extraction of all 6 scrapers (`standings`, `squad`, `player_career`, `transfers`, `competition_metadata`, `team_honours`) + `FormatterPipeline.run_all()`, and execute `python -m pytest -m live -v` to confirm 100% live scraping accuracy

## Workflow follow-up

- Run full test suites in both repos (`python -m pytest` in `FootballDB` and `php artisan test` in `FootballGames`) after applying the change.
- Archive the change with `/openspec-archive-change` once verification passes and review is complete.
