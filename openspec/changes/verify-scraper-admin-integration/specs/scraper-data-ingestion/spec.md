# Spec Delta

## Purpose

Defines deterministic, idempotent, memory-safe ingestion of freshly formatted football datasets into all core PostgreSQL tables without stale file shadowing or silent attribute loss.

## ADDED Requirements

### Requirement: Deterministic formatted artifact resolution prioritizes fresh scraper output
The ingestion layer SHALL resolve formatted JSON files from the configured scraper formatted output directory (`FootballDB/output/formatted`) before falling back to legacy public storage, eliminating silent reads of stale data.

#### Scenario: Freshly formatted file exists alongside older public storage file
- **WHEN** both `FootballDB/output/formatted/players.json` and `storage/app/public/data/players.json` exist
- **THEN** ingestion reads from `FootballDB/output/formatted/players.json` and reports the resolved source path in sync telemetry

#### Scenario: Targeted single-entity sync avoids reprocessing unrelated legacy files
- **WHEN** a specific-mode scrape job completes with `auto_sync` enabled for a single target (such as one player or one team)
- **THEN** ingestion syncs the affected entity dataset(s) rather than silently reading stale legacy bulk dumps

### Requirement: Complete core ecosystem table synchronization
The ingestion service SHALL idempotently upsert records across all core football tables with accurate foreign-key resolution and no dropped attributes.

#### Scenario: Teams, players, managers, and standings sync accurately
- **WHEN** formatted teams, players, managers, and standings are synced
- **THEN** each record is upserted idempotently by natural key (`slug`/`api_id` or composite unique keys), countries and competitions resolve cleanly, manager attributes (including country/nationality mapping) persist without mass-assignment drops, and `current_team_id` / team memberships stay consistent

#### Scenario: Player club careers, national careers, and career summaries sync without memory exhaustion
- **WHEN** formatted player career artifacts (including large multi-hundred-MB files) are synced
- **THEN** the service streams records in bounded chunks to upsert `player_season_stats`, `player_career_summaries`, and national team stats without exceeding PHP memory limits

#### Scenario: Transfers and team periods sync cleanly
- **WHEN** formatted transfers and squad/career period artifacts are synced
- **THEN** the service upserts `transfers` (excluding future transfers and handling free-agent null teams), derives and upserts `player_team_periods` and `manager_team_periods`, and updates current team references

#### Scenario: Competition metadata and team honours sync into competitions and competition seasons
- **WHEN** formatted competition metadata and team honours are synced
- **THEN** competition records (`api_id`, `country_id`, `tier`, metadata) are updated and historical trophy winners are linked to `competition_seasons.winner_team_id` where matching competitions and seasons exist

### Requirement: Sync integrity reporting and idempotency
Repeated synchronization of the same formatted dataset SHALL NOT create duplicate rows and SHALL return structured per-entity sync counts and skipped-record diagnostics.

#### Scenario: Re-running sync on unchanged formatted data is idempotent
- **WHEN** full or targeted synchronization runs twice on identical formatted JSON files
- **THEN** database row counts remain unchanged on the second run and the sync summary reports per-entity counts for all supported tables (`teams`, `players`, `managers`, `standings`, `player_season_stats`, `player_career_summaries`, `transfers`, `player_team_periods`, `manager_team_periods`, `competitions`, `honours`)
