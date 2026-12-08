# Proposal

## Why

The Admin Dashboard scraper page, Laravel backend job/ingestion services, and `FootballDB` Python scraper pipeline are only partially wired together, causing silent no-ops, dropped data, stale JSON reads, and unhandled targets when operated end-to-end. Verifying and completing every method across the full football data ecosystem ensures admins can reliably scrape, format, sync, and verify 100% of football entities directly from the dashboard on the local Windows runtime.

## What Changes

- **Complete `FootballDB` CLI Runner & Formatter Pipeline**: Wire all entity targets (`standings`, `team`, `player`, `transfers`, `competition`, `team_honours`, and `all`) across both `specific` and `bulk` modes in `cli/runner.py`, persist transfer and metadata outputs to disk, merge scraped `output/careers/*.json` into formatted players, and add formatters for careers, national careers, transfers, competition metadata, and team honours.
- **Fix Runtime Configuration, Process Control, & Data Health Dispatch**: Add explicit `SCRAPER_PROJECT_PATH` and `SCRAPER_PYTHON_PATH` config with a pre-flight health endpoint (`GET /api/v1/scraper/health`), track PIDs for real Windows/POSIX process cancellation, persist `records_scraped` from runner events, fix `AdminDataHealthController::triggerTargetedUpdate` target/mode mapping, and move heavy PostgreSQL sync onto queued background jobs.
- **Eliminate Stale Storage Shadow & Complete PostgreSQL Ingestion**: Resolve formatted JSON files from `FootballDB/output/formatted/` first (instead of stale `storage/app/public/data/`), fix `Manager` field mapping, and expand `DataIngestionService` (using streaming JSON parsing where needed) to idempotently upsert teams, players, managers, standings, player season stats, career summaries, national careers, transfers, `player_team_periods`, `manager_team_periods`, competition metadata, and team honours (`competition_seasons.winner_team_id`).
- **Fix Admin Scraper Dashboard UI & Live Updates**: Initialize `connectEcho(token)` on the Scraper page for live Reverb updates, reset `selectedFields` when switching targets, fix single-season `startYear`/`endYear` binding in `specific` mode, expose all ecosystem targets (including `competition` metadata, `team_honours`, and `format` mode), show environment health, and surface async sync job status and ingestion totals.
- **Add End-to-End & Live Verification Suite**: Add automated contract tests across `FootballDB` and `FootballGames` (real CLI runner -> formatter -> PostgreSQL ingestion tests without `Queue::fake()`), plus an opt-in live BeSoccer smoke-test verification suite covering every scraper method and data field.

## Capabilities

### New Capabilities

- `scraper-pipeline`: Unified `FootballDB` CLI runner, entity scrapers, and formatters covering standings, teams/squads, managers, player profiles and club/national careers, transfers, competition metadata, and team honours in both specific and bulk modes with structured progress events.
- `scraper-job-orchestration`: Laravel queue-based scraper job lifecycle on the local Windows host, including explicit Python/project configuration, environment health checks, real subprocess cancellation, progress/record persistence, Reverb broadcasting, and valid dispatch from Admin Scraper and Data Health endpoints.
- `scraper-data-ingestion`: Idempotent, memory-safe PostgreSQL synchronization from fresh `FootballDB` formatted artifacts across all core football tables (`teams`, `players`, `managers`, `standings`, `player_season_stats`, `player_career_summaries`, `transfers`, `player_team_periods`, `manager_team_periods`, `competitions`, `competition_seasons`), executed asynchronously without stale storage shadowing.
- `admin-scraper-dashboard`: Admin UI controls and telemetry for launching specific/bulk/format jobs across all ecosystem targets, monitoring live Reverb progress and logs, cancelling running subprocesses, viewing runtime health, and triggering/tracking database synchronization.

### Modified Capabilities

<!-- None: no existing specs exist under openspec/specs/. -->

## Impact

- **`d:\Projects\FootballDB`**: `cli/runner.py`, `scrapers/config.py`, `scrapers/transfers.py`, `scrapers/metadata.py`, `scrapers/player_career.py`, `formatters/pipeline.py`, `formatters/players.py`, new formatters for careers/transfers/metadata/honours, `tests/` (unit + live smoke suite).
- **`d:\Projects\FootballGames` (Backend)**: `config/scraper.php` (new), `.env.example`, `routes/api.php`, `app/Http/Controllers/Core/AdminScraperController.php`, `app/Http/Controllers/Core/AdminDataHealthController.php`, `app/Services/Scraper/ScraperExecutionService.php`, `app/Services/Scraper/DataIngestionService.php`, `app/Jobs/ExecuteScraperJob.php`, new `SyncScraperDataJob`, `app/Models/Core/ScrapingJob.php` + migration (PID/sync metadata), `app/Models/Core/Manager.php`, `tests/Feature/` (E2E & ingestion tests).
- **`d:\Projects\FootballGames` (Frontend)**: `resources/js/store/apis/core/scraper.api.ts`, `resources/js/pages/Admin/Scraper/index.tsx`, `JobProgressCard.tsx`, `SyncDatabasePanel.tsx`, `JobHistoryTable.tsx`.
