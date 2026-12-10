# scraper-error-recovery Specification

## Purpose

Prevents single-record failures from aborting bulk sync jobs by logging skipped items to both the database and a per-job `.jsonl` file, with single and bulk retry or dismissal actions.

## Requirements

### Requirement: Fault-tolerant per-item error skipping and logging
When a single record fails during database synchronization, the system SHALL skip that record, continue processing remaining records, persist the failure in `scraping_job_errors`, and append a JSON line to the job's `.jsonl` error log file.

#### Scenario: Single invalid record does not abort sync
- **WHEN** one team or player record fails validation or a database constraint during sync
- **THEN** the record is logged to `scraping_job_errors` and `storage/app/scraper-errors/job-{uuid}.jsonl`, remaining records continue syncing, and the job finishes with `status = "completed_with_errors"`

### Requirement: Single and bulk error recovery actions
The system SHALL allow an admin to list logged errors for a job, retry one or multiple selected errors, dismiss one or multiple errors, and download the job's `.jsonl` error log file.

#### Scenario: Bulk retrying selected errors
- **WHEN** an admin selects multiple `pending` errors and triggers `POST /api/v1/admin/scraper/jobs/{uuid}/errors/retry`
- **THEN** the system re-attempts ingestion for each selected payload, increments `attempts`, and marks succeeded items as `resolved`

#### Scenario: Downloading the job error log
- **WHEN** an admin requests `GET /api/v1/admin/scraper/jobs/{uuid}/errors/download`
- **THEN** the system streams the job's `.jsonl` error log file as an attachment
