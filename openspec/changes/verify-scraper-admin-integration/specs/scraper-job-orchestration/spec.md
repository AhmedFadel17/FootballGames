# Spec Delta

## Purpose

Defines how the backend validates local scraper runtime readiness, queues and executes scraper and sync jobs, streams live progress, cancels running subprocesses, and maps targeted updates from Data Health.

## ADDED Requirements

### Requirement: Local Windows runtime configuration and environment health check
The backend SHALL read scraper project path and Python executable settings from dedicated application configuration and expose an admin-only health check endpoint verifying runtime readiness before jobs are run.

#### Scenario: Health check succeeds when local runtime is properly configured
- **WHEN** an authenticated admin requests `GET /api/v1/scraper/health` on a configured host
- **THEN** the response returns HTTP 200 with readiness indicators covering the scraper directory, competition registry file, Python binary version, required Python imports, formatted output directory writability, and queue worker status

#### Scenario: Health check reports actionable diagnostics when misconfigured
- **WHEN** the configured scraper path, Python executable, or competition registry is missing or inaccessible
- **THEN** `GET /api/v1/scraper/health` reports the specific failing check(s) and non-ready status without throwing an unhandled server error

### Requirement: Accurate job lifecycle, progress broadcasting, and record persistence
The backend SHALL execute queued scraper jobs as subprocesses, persist live progress, stage, final `records_scraped`, and logs, and broadcast progress events over WebSockets.

#### Scenario: Successful job persists scraped record count and formatted summary
- **WHEN** a queued scraper subprocess exits with code 0 after emitting structured progress and completion events
- **THEN** the job record transitions from `pending` to `running` to `completed` with `progress = 100`, persisted `records_scraped` matching the runner completion payload, full log output, and broadcast progress updates on the admin scraper channel

#### Scenario: Failed job records error details and broadcasts failure
- **WHEN** a queued scraper subprocess exits with a non-zero exit code or fails to start
- **THEN** the job record transitions to `failed` with stderr and exit code saved in `error_message` and `log_output`, and broadcasts a `failed` progress event

### Requirement: Real subprocess cancellation
Cancelling a running scraper job SHALL terminate the active OS subprocess (including child processes on Windows) and preserve the `cancelled` terminal state.

#### Scenario: Admin cancels a running scraper job
- **WHEN** an authenticated admin sends `POST /api/v1/scraper/jobs/{uuid}/cancel` for a `running` job with an active PID
- **THEN** the backend terminates the subprocess tree, records the job status as `cancelled`, and the job runner does NOT overwrite the status to `completed` or `failed` afterward

#### Scenario: Admin cancels a pending job before execution starts
- **WHEN** an authenticated admin cancels a job still in `pending` state
- **THEN** the job is marked `cancelled` and the worker immediately skips execution if it dequeues the job

### Requirement: Validated scraper configuration and Data Health targeted dispatch
Both the Admin Scraper API and Data Health targeted update API SHALL validate and dispatch only combinations supported by the scraper runner.

#### Scenario: Admin scraper config exposes all supported targets and modes
- **WHEN** an authenticated admin requests `GET /api/v1/scraper/config`
- **THEN** the response returns the loaded competitions registry, default seasons, all supported targets (`player`, `team`, `standings`, `transfers`, `competition`, `team_honours`, `all`), supported modes (`specific`, `bulk`, `format`), and target-specific field options

#### Scenario: Data Health targeted update dispatches valid runner parameters
- **WHEN** an authenticated admin triggers `POST /api/v1/data-health/trigger-update` for a competition, team, or player
- **THEN** the backend maps the entity and requested data type to a valid `mode`, `target_type`, `slug` or `competition`, and season range accepted by the scraper runner, returning HTTP 422 for unsupported combinations instead of crashing the worker

### Requirement: Asynchronous database sync job dispatch
Manual database synchronization from the Admin API SHALL execute asynchronously via the queue rather than blocking an HTTP request.

#### Scenario: Admin triggers database sync via API
- **WHEN** an authenticated admin sends `POST /api/v1/scraper/sync`
- **THEN** the backend queues a tracked sync job and returns HTTP 202 with the job descriptor, allowing the client to track progress and final per-entity sync counts without HTTP timeouts
