# Spec Delta

## Purpose

Defines the Admin Scraper Dashboard user experience for verifying scraper runtime health, configuring and launching all scraping/formatting/sync modes, monitoring live progress over WebSockets, and inspecting job outcomes.

## ADDED Requirements

### Requirement: Scraper runtime health visibility on dashboard load
The Admin Scraper Dashboard SHALL fetch and display live scraper environment health status so admins know immediately whether the Python scraper, competition registry, and queue runtime are ready.

#### Scenario: Environment is healthy
- **WHEN** an admin opens `/dashboard/admin/scraper` and `GET /api/v1/scraper/health` reports ready
- **THEN** the dashboard displays a healthy status badge with Python version and competition count and enables job dispatch

#### Scenario: Environment has a configuration error
- **WHEN** `GET /api/v1/scraper/health` reports a missing path, invalid Python executable, or missing registry
- **THEN** the dashboard surfaces the specific diagnostic message prominently so the admin can diagnose the issue before launching jobs

### Requirement: Complete, consistent launch form for all modes and targets
The Admin Scraper launch form SHALL support `specific`, `bulk`, and `format` modes across all ecosystem targets without stale state or parameter mismatches.

#### Scenario: Switching target type resets incompatible field selections
- **WHEN** an admin switches the Entity Target Type (for example from `player` to `team` or `standings`)
- **THEN** `selectedFields` resets to the valid default fields for the newly selected target type

#### Scenario: Single-season specific mode sends matching start and end years
- **WHEN** an admin selects `specific` mode with a season year (for example `2026` for a `team` or `standings` scrape) and submits the form
- **THEN** both `start_year` and `end_year` in the dispatched request equal the selected season year (`2026`)

#### Scenario: Competition, honours, and format-only actions are selectable from the UI
- **WHEN** an admin selects `competition`, `team_honours`, or `format` mode in the launcher
- **THEN** the form displays the appropriate slug/competition/season inputs and dispatches a valid payload accepted by the backend

### Requirement: Live WebSocket progress updates with polling fallback and real cancellation
The Admin Scraper Dashboard SHALL establish the Reverb WebSocket connection on the Scraper page, update active job progress/logs in real time, and allow cancelling running jobs.

#### Scenario: Admin opens scraper page directly and receives live job events
- **WHEN** an admin navigates directly to `/dashboard/admin/scraper` (without visiting any other WebSocket page first) and launches a job
- **THEN** the page initializes the Echo/Reverb connection, subscribes to `admin-scraper` `.scraper.progress` events, updates progress percentage, stage, and console logs live, and refreshes job history upon completion

#### Scenario: Admin cancels a running job from the progress card
- **WHEN** an admin clicks Cancel Task on a running job
- **THEN** the UI invokes the cancel endpoint, reflects the `cancelled` status, and stops showing the job as running

### Requirement: Asynchronous database sync tracking in the sync panel
The Database Synchronization panel SHALL trigger asynchronous database sync jobs and display live sync progress and final counts across all synced entity tables.

#### Scenario: Admin triggers manual database sync from the dashboard
- **WHEN** an admin clicks "Sync Formatted to Database"
- **THEN** the UI queues the async sync job, displays active sync progress in the job card/panel, and renders final synced counts across all ingested tables once completed
