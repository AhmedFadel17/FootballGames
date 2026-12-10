# Tasks

## 1. Database & Models

- [x] 1.1 Create migration adding `checkpoint` (JSON nullable) and `error_log_path` (string nullable) to `scraping_jobs` and creating `scraping_job_errors` (`id`, `scraping_job_id`, `entity_type`, `identifier`, `payload` JSON, `error_message`, `status`, `attempts`, `timestamps`); run `php artisan migrate` and verify schema.
- [x] 1.2 Update `App\Models\Core\ScrapingJob` (casts + `errors()` relation) and create `App\Models\Core\ScrapingJobError` model; verify via tinker/unit test.

## 2. Checkpointed Sync & Fault-Tolerant Error Recovery (Backend)

- [x] 2.1 Update `DataIngestionService` to support starting from a `(stage, offset)` checkpoint, checking a pause/cancel callback between batches, emitting live per-stage/per-batch progress, and isolating failing records (batch-then-row fallback) into `scraping_job_errors` + `storage/app/scraper-errors/job-{uuid}.jsonl`.
- [x] 2.2 Update `SyncScraperDataJob` to persist `checkpoint` on each batch, stop cleanly with `status = 'paused'` when pause is requested, and set `status = 'completed_with_errors'` when skipped errors exist.
- [x] 2.3 Add single/bulk error retry helper in `DataIngestionService` (re-ingesting stored `payload` by `entity_type`, updating `attempts` and `status = 'resolved'`).
- [x] 2.4 Add Admin API endpoints in `ScraperController` & `routes/api.php`: `pause`, `resume`, `retry`, `errors` (list), `errors/retry` (single/bulk), `errors/dismiss` (single/bulk), and `errors/download` (`.jsonl`); verify with Pest feature tests.

## 3. Opposite-Side Slide-Over Inspector Drawer (Frontend — EN/AR + RTL)

- [x] 3.1 Add RTK Query hooks in `resources/js/store/apis/admin/scraper.api.ts` for `pause`, `resume`, `retry`, `getJobErrors`, `retryJobErrors`, and `dismissJobErrors`.
- [x] 3.2 Build `JobInspectorDrawer.tsx` docked at `end-0` (opposite sidebar in LTR & RTL) with header controls (**Pause**, **Resume**, **Retry**, **Cancel**) and 3 tabs: **Stages** (live per-table breakdown), **Errors** (checkbox selection, single/bulk Retry, Dismiss, Download `.jsonl`), and **Live Logs**.
- [x] 3.3 Wire `JobInspectorDrawer` into `Admin/Scraper/index.tsx` and `JobHistoryTable.tsx` (opening drawer on **Inspect** without scrolling) and add all EN/AR translations to `locales/{en,ar}/adminSystem.json`.

## 4. Verification

- [x] 4.1 Run `npm run build` and Pest scraper tests to confirm zero build/test errors.
