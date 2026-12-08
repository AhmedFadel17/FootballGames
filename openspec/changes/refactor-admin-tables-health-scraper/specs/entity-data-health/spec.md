# Spec Delta

## Purpose

Computes and exposes per-entity data completeness percentages, freshness statuses, and scraped coverage metrics across Core football entities (`Competitions`, `Teams`, `Players`) so administrators can identify incomplete or stale records directly in entity tables.

## ADDED Requirements

### Requirement: Per-competition health score and scraped seasons coverage
The system SHALL compute and return for each competition in the admin list response a `health_score` (0 to 100), a `health_status` (`up_to_date`, `needs_refresh`, `stale`, or `missing`), the count of scraped seasons (`seasons_count`), the scraped season year range (`min_season_year`, `max_season_year`), linked `teams_count`, and whether current-season standings exist (`has_current_standings`).

#### Scenario: Viewing an up-to-date competition with multiple scraped seasons
- **WHEN** an administrator loads the Competitions admin list and a competition has complete metadata, current-season standings, linked teams, and multiple scraped seasons
- **THEN** the response includes a high `health_score`, `health_status` of `up_to_date`, `seasons_count`, and `min_season_year`/`max_season_year` values rendered as a visual percentage and year range in the table

#### Scenario: Viewing a competition with no scraped standings or teams
- **WHEN** a competition has zero standings and zero linked teams
- **THEN** the response reports `health_status` as `missing` and `seasons_count` as `0`

### Requirement: Per-team health score and squad coverage
The system SHALL compute and return for each team in the admin list response a `health_score` (0 to 100), a `health_status`, `squad_count`, `has_manager`, and `standings_seasons_count`.

#### Scenario: Viewing a team with a populated squad and manager
- **WHEN** an administrator loads the Teams admin list for a team with complete metadata, at least 15 squad players, an assigned manager, and standings history
- **THEN** the response returns the computed `health_score` and coverage counters, which the Teams table renders in the Squad & Staff and Health columns

### Requirement: Per-player health score and career coverage
The system SHALL compute and return for each player in the admin list response a `health_score` (0 to 100), a `health_status`, `career_seasons_count`, and `transfers_count`.

#### Scenario: Viewing a player missing career data
- **WHEN** a player has biographical metadata but zero career season stats, team periods, or career summaries
- **THEN** the response returns a reduced `health_score` reflecting the missing career component and displays the gap in the Players table

### Requirement: Filtering Core tables by health status
The system SHALL allow administrators to filter the Competitions, Teams, and Players admin list endpoints by `health_status` (`up_to_date`, `needs_refresh`, `stale`, `missing`).

#### Scenario: Filtering competitions to show only stale or missing leagues
- **WHEN** an administrator selects `stale` in the Health Status filter of the Competitions table
- **THEN** the backend returns only competitions whose computed `health_status` is `stale`
