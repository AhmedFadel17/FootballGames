# scraper-resumable-sync Specification

## Purpose

Enables admins to monitor real-time per-stage progress of database sync jobs, pause running sync jobs cleanly at batch boundaries, resume from the saved checkpoint, and retry failed or cancelled jobs.

## Requirements

### Requirement: Granular per-stage progress reporting
The sync job SHALL track and broadcast per-stage status (`pending`, `running`, `completed`, `paused`), processed item counts, total item counts, and error counts as batches complete.

#### Scenario: Live batch progress during large table sync
- **WHEN** a `SyncScraperDataJob` processes batches of `players.json`
- **THEN** the job updates `checkpoint.stages.players.processed` and broadcasts progress updates after each batch rather than waiting for the entire table to finish

### Requirement: Pause and resume from checkpoint
The system SHALL allow an admin to pause a running sync job and later resume it from the exact `(stage, offset)` checkpoint without reprocessing completed stages or batches.

#### Scenario: Pausing a running sync job
- **WHEN** an admin triggers `POST /api/v1/admin/scraper/jobs/{uuid}/pause` on a running sync job
- **THEN** the worker finishes its current batch, persists `checkpoint` with `status = "paused"`, and exits cleanly

#### Scenario: Resuming a paused sync job
- **WHEN** an admin triggers `POST /api/v1/admin/scraper/jobs/{uuid}/resume` on a paused sync job
- **THEN** a new queued worker resumes from `checkpoint.stage` and `checkpoint.offset` and transitions the job back to `running`

### Requirement: Retry failed or cancelled jobs
The system SHALL allow an admin to retry a `failed` or `cancelled` scrape or sync job.

#### Scenario: Retrying a failed job
- **WHEN** an admin triggers `POST /api/v1/admin/scraper/jobs/{uuid}/retry`
- **THEN** the system dispatches a new execution for that job's parameters (resuming from checkpoint if a sync checkpoint exists)
