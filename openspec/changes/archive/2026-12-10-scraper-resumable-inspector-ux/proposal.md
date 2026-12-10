# Proposal

## Why

Long-running database sync and scrape jobs in the Admin Scraper & Health Hub currently appear frozen at coarse percentages (e.g., 36% or 90%) with no visibility into which stage or item count is being processed, cannot be paused and resumed, abort the entire job on a single bad record, and force admins to scroll up when clicking **Inspect** in Execution History.

## What Changes

- **Checkpointed Pause, Resume & Retry**: Add `checkpoint` (JSON) and `error_log_path` columns plus `paused` and `completed_with_errors` statuses to `scraping_jobs`. Allow admins to pause a running `SyncScraperDataJob` between batches, resume from the exact `(stage, offset)` checkpoint, and retry failed/cancelled jobs.
- **Fault-Tolerant Per-Item Error Logging & Recovery**: Add a `scraping_job_errors` table and per-job `.jsonl` error log file. Individual record failures during sync are skipped and logged instead of aborting the job, and admins can inspect, retry (single or bulk), dismiss, or download the error log.
- **Granular Live Stage Progress**: Broadcast per-stage and per-batch item counts (`processed / total`, `errors`, `stage` status) via Laravel Reverb.
- **Opposite-Side Slide-Over Inspector Drawer**: Replace the inline `JobProgressCard` scroll pattern on `Admin/Scraper` with a slide-over Inspector Drawer docked on the opposite side of the sidebar (`end-0` — right in LTR, left in RTL) with **Stages**, **Errors**, and **Live Logs** tabs, fully localized in EN/AR.

## Capabilities

### New Capabilities
- `scraper-resumable-sync`: Checkpointed pause/resume, granular per-stage progress reporting, and job retry for database sync jobs.
- `scraper-error-recovery`: Fault-tolerant per-item error skipping, structured DB + `.jsonl` error logging, and single/bulk error retry or dismissal.
- `scraper-inspector-drawer`: Opposite-side slide-over Inspector Drawer UI in the Admin Scraper Hub with Stages, Errors, and Live Logs tabs (EN/AR + RTL).

### Modified Capabilities
<!-- None -->

## Impact

- **Backend**: New migration (`scraping_jobs` columns + `scraping_job_errors` table), `ScrapingJob` & `ScrapingJobError` models, `DataIngestionService`, `SyncScraperDataJob`, `ScraperController` + `routes/api.php`.
- **Frontend**: `resources/js/store/apis/admin/scraper.api.ts`, `resources/js/pages/Admin/Scraper/` (`index.tsx`, `JobHistoryTable.tsx`, new `JobInspectorDrawer.tsx` & sub-tabs), `resources/js/i18n/locales/{en,ar}/adminSystem.json`.
