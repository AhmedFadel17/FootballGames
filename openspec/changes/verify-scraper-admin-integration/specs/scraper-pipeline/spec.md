# Spec Delta

## Purpose

Defines the end-to-end command-line scraping and formatting contract for extracting, checkpointing, and normalizing all football entities across specific, bulk, and format-only execution modes.

## ADDED Requirements

### Requirement: Specific mode supports every ecosystem entity target
The scraper runner SHALL execute and persist raw output files for every supported target (`standings`, `team`, `player`, `transfers`, `competition`, `team_honours`) when invoked in `specific` mode.

#### Scenario: Specific player scrape persists profile and career data
- **WHEN** the runner executes in `specific` mode for target `player` with a valid player slug
- **THEN** it extracts biographical details, rating, market value, club career, national career, and career summary according to requested fields, persists the raw player artifact to disk, and increments `records_scraped`

#### Scenario: Specific team scrape persists squad roster and managers
- **WHEN** the runner executes in `specific` mode for target `team` with a valid team slug and season year
- **THEN** it extracts players and managers for that season, persists the squad checkpoint under the competition or custom namespace, and increments `records_scraped`

#### Scenario: Specific standings scrape persists competition season table
- **WHEN** the runner executes in `specific` mode for target `standings` with a valid competition key and season year
- **THEN** it extracts standings rows for that competition and season, persists the season checkpoint, and increments `records_scraped` by the number of rows extracted

#### Scenario: Specific transfers scrape persists player transfer history
- **WHEN** the runner executes in `specific` mode for target `transfers` with a valid player slug
- **THEN** it extracts the player's transfer history, persists the raw transfer artifact to disk, and increments `records_scraped`

#### Scenario: Specific competition metadata and team honours scrapes persist outputs
- **WHEN** the runner executes in `specific` mode for target `competition` or `team_honours` with a valid slug
- **THEN** it extracts the corresponding metadata or trophy history, persists the artifact to disk, and increments `records_scraped`

#### Scenario: Missing required identifier fails with non-zero exit code
- **WHEN** the runner is invoked in `specific` mode without the required slug or competition identifier for the selected target
- **THEN** it emits a structured error event (when JSON events are enabled) and exits with a non-zero exit code rather than succeeding silently with zero records

### Requirement: Bulk mode supports every ecosystem entity target across competition and season scopes
The scraper runner SHALL execute multi-entity extraction in `bulk` mode for targets `standings`, `team`, `player`, `transfers`, `competition`, `team_honours`, and `all` across the requested competition(s) and season year range.

#### Scenario: Bulk standings scrape covers every competition and season in range
- **WHEN** the runner executes in `bulk` mode for target `standings` with a competition filter (or all competitions) and a season range
- **THEN** it scrapes and saves standings for each competition-season pair and emits incremental progress events

#### Scenario: Bulk team, player, transfer, competition, and honours scrapes derive targets from scraped rosters and registry
- **WHEN** the runner executes in `bulk` mode for target `team`, `player`, `transfers`, `competition`, `team_honours`, or `all`
- **THEN** it resolves the entities to scrape from the competition registry and previously scraped standings/squads, executes each entity scraper with rate limiting and checkpointing, and reports accurate `records_scraped` and `errors` counts

### Requirement: Formatter pipeline consolidates all scraped entity types
The formatter pipeline SHALL consolidate raw scraped artifacts into normalized formatted JSON outputs for all ecosystem entities when invoked via `format` mode or `--auto-format`.

#### Scenario: Specific player career scrapes merge into formatted players and careers outputs
- **WHEN** a single player is scraped in `specific` mode and the formatter pipeline runs
- **THEN** the player's biographical details, rating, market value, club season stats, national career stats, and career summary are reflected in the formatted players and careers outputs even if the player has no raw squad file

#### Scenario: Formatter produces normalized outputs for all entity categories
- **WHEN** the formatter pipeline runs in full (`run_all`)
- **THEN** it produces normalized formatted files for teams, players, managers, standings, player careers (club and national), transfers, competition metadata, and team honours, and returns per-entity record counts in the completion event

### Requirement: Structured JSON event contract and live selector verification
The scraper runner SHALL emit machine-parseable progress and completion events on stdout and provide an opt-in live verification check against upstream source pages.

#### Scenario: Completion event reports final scraped and formatted totals
- **WHEN** a scrape or format run finishes with `--json-events` enabled
- **THEN** stdout contains structured events including progress percentage, stage, message, and a final completion payload with `records_scraped`, `errors`, and `formatted` counts

#### Scenario: Live smoke verification validates upstream selectors
- **WHEN** an operator runs the opt-in live verification suite
- **THEN** each entity scraper validates non-empty, schema-valid extraction for a known reference competition, team, and player without relying on mocked HTML fixtures
