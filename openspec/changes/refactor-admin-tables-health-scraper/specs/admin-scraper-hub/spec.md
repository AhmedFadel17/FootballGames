# Spec Delta

## Purpose

Consolidates global data health metrics and scraper orchestration into a single Scraper & Data Health Hub page, while enabling targeted per-entity scraping directly from Core entity table rows via a Quick Scrape Modal.

## ADDED Requirements

### Requirement: Unified Scraper and Data Health Hub
The system SHALL present runtime scraper diagnostics, global data health KPI summary cards, the bulk/manual scrape launcher, live job progress, database synchronization controls, and job execution history on a single dark-themed Admin Scraper & Data Health Hub page.

#### Scenario: Viewing global data health and scraper status together
- **WHEN** an administrator navigates to `/dashboard/admin/scraper`
- **THEN** the page displays both the scraper runtime health banner and the global completeness KPI cards (overall health score, competitions, teams, and players coverage) alongside the scraper launcher and job history

#### Scenario: Legacy Data Health route redirects to the unified hub
- **WHEN** an administrator visits the legacy `/dashboard/admin/data-health` URL
- **THEN** the router redirects them to `/dashboard/admin/scraper` and the admin sidebar no longer displays a duplicate Data Health link

### Requirement: Inline Quick Scrape Modal from Core entity rows
The system SHALL provide a Scrape/Update action icon on each row of the Competitions, Teams, and Players tables that opens a Quick Scrape Modal pre-filled for that entity.

#### Scenario: Scraping a specific competition for a season range
- **WHEN** an administrator clicks the Scrape action on a competition row, selects a target scope (`standings`, `squad`, `metadata`, or `all`) and a season year range (defaulting to the current season), and submits
- **THEN** the system dispatches a targeted scrape job via the backend API, shows a success toast with a link to monitor the job in the Scraper Hub, and closes the modal

#### Scenario: Scraping a specific team or player
- **WHEN** an administrator clicks the Scrape action on a team or player row and chooses an allowed scope (`squad`, `honours`, `all` for teams; `stats`, `transfers`, `all` for players)
- **THEN** the system dispatches the corresponding targeted scrape job with `auto_format` and optional `auto_sync` enabled

### Requirement: Targeted scrape endpoint supports season ranges
The system SHALL accept optional `start_year`, `end_year`, and `auto_sync` parameters on the targeted entity update endpoint while maintaining backwards compatibility with `season_year`.

#### Scenario: Submitting a multi-year competition scrape
- **WHEN** the Quick Scrape Modal submits `entity_type: "competition"`, `entity_id`, `target_data: "standings"`, `start_year: 2020`, and `end_year: 2026`
- **THEN** the backend validates `start_year <= end_year` and dispatches the scraper job for the requested year range
