# Design

## Context

See [proposal.md](./proposal.md) for motivation. Currently `SyncScraperDataJob` runs `DataIngestionService::syncTarget()` in one continuous loop, only updating `progress` once per table, aborting the entire job on any SQL exception, and rendering `JobProgressCard` inline above `JobHistoryTable`.

## Goals / Non-Goals

**Goals:**
- Make database sync resumable at batch boundaries (`checkpoint` JSON: `{ stage, offset, stages }`).
- Isolate per-record errors into `scraping_job_errors` + `storage/app/scraper-errors/job-{uuid}.jsonl` so bulk syncs never abort on a single bad row.
- Provide an opposite-side slide-over Inspector Drawer (`end-0`) with Stages, Errors (single/bulk retry & dismiss), and Live Logs tabs.

**Non-Goals:**
- Adding checkpointed pause/resume inside the external Python `FootballDB` CLI subprocess (Option B — deferred).

## Decisions

1. **Dual error storage (`scraping_job_errors` table + `.jsonl` file)**
   - *Choice*: Write each skipped record to both `scraping_job_errors` (queryable/paginated for UI checkboxes & bulk retry) and `storage/app/scraper-errors/job-{uuid}.jsonl` (single downloadable log file).
   - *Rationale*: Gives fast UI filtering/selection/bulk-retry in the drawer while also satisfying the single-file downloadable audit log.

2. **Cooperative pause via DB/Cache flag checked between batches**
   - *Choice*: `POST /pause` sets `scraping_jobs.status = 'pausing'` (or a cache flag `scraper:pause:{uuid}`). Between every batch (e.g., 250–500 items), `DataIngestionService` checks the flag; if set, it saves `{ stage, offset, stages }` into `checkpoint`, sets `status = 'paused'`, broadcasts the update, and returns cleanly.
   - *Rationale*: Safe on Windows and Linux without OS signals, never leaves a half-committed transaction.

3. **Slide-over Inspector Drawer docked at `end-0`**
   - *Choice*: Fixed right-edge (`end-0`) drawer in LTR, automatically docking to the left edge in RTL (`dir="rtl"`), opposite the `start-0` sidebar.
   - *Rationale*: Eliminates scroll-jumping when clicking Inspect in `JobHistoryTable` and works natively with the existing logical Tailwind setup.

## Risks / Trade-offs

- **Per-row try/catch inside batch transactions** -> On PostgreSQL, an exception inside a transaction aborts the transaction unless wrapped in a `SAVEPOINT` (`DB::transaction()` nested savepoint) or executed per-row on batch fallback. *Mitigation*: Run fast bulk/batch transaction first; only on batch exception fall back to per-row savepoint/try-catch so happy-path stays fast while bad rows are isolated cleanly.
