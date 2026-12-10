<?php

namespace App\Http\Controllers\Core;

use App\Http\Controllers\Controller;
use App\Jobs\ExecuteScraperJob;
use App\Jobs\SyncScraperDataJob;
use App\Models\Core\ScrapingJob;
use App\Models\Core\ScrapingJobError;
use App\Services\Scraper\DataIngestionService;
use App\Services\Scraper\ScraperExecutionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\File;
use Illuminate\Validation\ValidationException;

class AdminScraperController extends Controller
{
    protected ScraperExecutionService $executionService;
    protected DataIngestionService $ingestionService;

    public function __construct(
        ScraperExecutionService $executionService,
        DataIngestionService $ingestionService
    ) {
        $this->executionService = $executionService;
        $this->ingestionService = $ingestionService;
    }

    /**
     * Run pre-flight diagnostics for the local FootballDB scraper runtime.
     */
    public function health(): JsonResponse
    {
        return response()->json($this->executionService->checkHealth());
    }

    /**
     * Get scraper configuration: competitions, seasons, modes, targets, fields.
     */
    public function getConfig(): JsonResponse
    {
        $projectPath = (string) config('scraper.project_path', base_path('../FootballDB'));
        $registryFile = rtrim($projectPath, '/\\') . DIRECTORY_SEPARATOR . 'scrapers' . DIRECTORY_SEPARATOR . 'competitions_registry.json';

        $competitions = [];
        if (File::exists($registryFile)) {
            $regData = json_decode(File::get($registryFile), true);
            $competitions = $regData['competitions'] ?? [];
        }

        return response()->json([
            'competitions' => $competitions,
            'default_seasons' => config('scraper.default_seasons', range(2018, 2027)),
            'modes' => [
                ['value' => 'specific', 'label' => 'Specific Target'],
                ['value' => 'bulk', 'label' => 'Bulk Competition'],
                ['value' => 'format', 'label' => 'Format Only'],
            ],
            'target_types' => [
                ['value' => 'player', 'label' => 'Player Profile & Career'],
                ['value' => 'team', 'label' => 'Team Squad & Staff'],
                ['value' => 'standings', 'label' => 'Standings & Table'],
                ['value' => 'transfers', 'label' => 'Player Transfers'],
                ['value' => 'competition', 'label' => 'Competition Metadata'],
                ['value' => 'team_honours', 'label' => 'Team Honours & Trophies'],
                ['value' => 'all', 'label' => 'Full Ecosystem Pipeline'],
            ],
            'player_fields' => [
                ['id' => 'bio', 'label' => 'Biographical Details & Enums'],
                ['id' => 'market_value', 'label' => 'Market Value & ELO Rating'],
                ['id' => 'career', 'label' => 'Club Career History'],
                ['id' => 'national_career', 'label' => 'National Team Career'],
                ['id' => 'career_summary', 'label' => 'Career Summary Totals'],
            ],
            'squad_fields' => [
                ['id' => 'players', 'label' => 'Players Roster'],
                ['id' => 'managers', 'label' => 'Coaching Staff & Managers'],
            ],
        ]);
    }

    /**
     * Launch a scrape or format job (bulk, specific, or format).
     */
    public function run(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'mode' => 'required|in:bulk,specific,format',
            'target_type' => 'required|in:player,team,standings,transfers,competition,team_honours,all',
            'slug' => 'nullable|string',
            'competition' => 'nullable|string',
            'start_year' => 'nullable|integer|min:1950|max:2035',
            'end_year' => 'nullable|integer|min:1950|max:2035',
            'fields' => 'nullable|array',
            'auto_format' => 'boolean',
            'auto_sync' => 'boolean',
        ]);

        if ($validated['mode'] === 'specific') {
            $target = $validated['target_type'];
            if ($target === 'all') {
                throw ValidationException::withMessages([
                    'target_type' => ['Target "all" is only supported in bulk or format mode.'],
                ]);
            }
            if (in_array($target, ['player', 'team', 'transfers', 'team_honours'], true) && empty($validated['slug'])) {
                throw ValidationException::withMessages([
                    'slug' => ["A target slug is required for specific {$target} scrapes."],
                ]);
            }
            if (in_array($target, ['standings', 'competition'], true) && empty($validated['slug']) && empty($validated['competition'])) {
                throw ValidationException::withMessages([
                    'competition' => ["A competition key or slug is required for specific {$target} scrapes."],
                ]);
            }
        }

        $job = $this->executionService->dispatchJob($validated);

        return response()->json([
            'message' => 'Scraping job queued successfully.',
            'job' => $job,
        ], 202);
    }

    /**
     * List recent scrape jobs.
     */
    public function listJobs(Request $request): JsonResponse
    {
        $jobs = ScrapingJob::orderBy('created_at', 'desc')->paginate(20);
        return response()->json($jobs);
    }

    /**
     * Get specific job status and live logs.
     */
    public function getJobStatus(string $uuid): JsonResponse
    {
        $job = ScrapingJob::where('job_uuid', $uuid)->firstOrFail();
        return response()->json($job);
    }

    /**
     * Cancel pending or running job (terminating active OS subprocess if running).
     */
    public function cancel(string $uuid): JsonResponse
    {
        $job = ScrapingJob::where('job_uuid', $uuid)->firstOrFail();
        $updated = $this->executionService->cancelJob($job);

        return response()->json([
            'message' => 'Job cancelled successfully.',
            'job' => $updated,
        ]);
    }

    /**
     * Queue asynchronous synchronization from formatted JSON into PostgreSQL.
     */
    public function syncToDatabase(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'target_type' => 'nullable|in:all,player,team,standings,transfers,competition,team_honours',
            'slug' => 'nullable|string',
        ]);

        $job = $this->executionService->dispatchSyncJob(
            $validated['target_type'] ?? 'all',
            $validated['slug'] ?? null
        );

        return response()->json([
            'message' => 'Database synchronization queued.',
            'job' => $job,
        ], 202);
    }

    public function pause(string $uuid): JsonResponse
    {
        $job = ScrapingJob::where('job_uuid', $uuid)->firstOrFail();
        if ($job->status !== 'running') {
            return response()->json(['message' => 'Only running jobs can be paused.', 'job' => $job], 422);
        }

        Cache::put("scraper:pause:{$job->job_uuid}", true, now()->addHours(2));
        $job->update(['status' => 'pausing']);

        return response()->json([
            'message' => 'Pause requested. Job will stop cleanly after the current stage/batch.',
            'job' => $job->fresh(),
        ]);
    }

    public function resume(string $uuid): JsonResponse
    {
        $job = ScrapingJob::where('job_uuid', $uuid)->firstOrFail();
        if (!in_array($job->status, ['paused', 'pausing', 'failed'], true)) {
            return response()->json(['message' => 'Job is not paused or resumable.', 'job' => $job], 422);
        }

        Cache::forget("scraper:pause:{$job->job_uuid}");
        $job->update([
            'status' => 'pending',
            'error_message' => null,
        ]);

        if ($job->mode === 'sync') {
            SyncScraperDataJob::dispatch($job->id);
        } else {
            ExecuteScraperJob::dispatch($job->id);
        }

        return response()->json([
            'message' => 'Job resumed from checkpoint.',
            'job' => $job->fresh(),
        ], 202);
    }

    public function retry(string $uuid): JsonResponse
    {
        $job = ScrapingJob::where('job_uuid', $uuid)->firstOrFail();
        Cache::forget("scraper:pause:{$job->job_uuid}");

        $job->update([
            'status' => 'pending',
            'error_message' => null,
            'progress' => $job->mode === 'sync' && !empty($job->checkpoint) ? (int) $job->progress : 0,
        ]);

        if ($job->mode === 'sync') {
            SyncScraperDataJob::dispatch($job->id);
        } else {
            ExecuteScraperJob::dispatch($job->id);
        }

        return response()->json([
            'message' => 'Job retry queued.',
            'job' => $job->fresh(),
        ], 202);
    }

    public function listErrors(Request $request, string $uuid): JsonResponse
    {
        $job = ScrapingJob::where('job_uuid', $uuid)->firstOrFail();
        $query = $job->errors()->orderByDesc('id');

        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        return response()->json($query->paginate(50));
    }

    public function retryErrors(Request $request, string $uuid, DataIngestionService $ingestionService): JsonResponse
    {
        $job = ScrapingJob::where('job_uuid', $uuid)->firstOrFail();
        $validated = $request->validate([
            'error_ids' => 'nullable|array',
            'error_ids.*' => 'integer',
        ]);

        $query = $job->errors()->where('status', 'pending');
        if (!empty($validated['error_ids'])) {
            $query->whereIn('id', $validated['error_ids']);
        }

        $errors = $query->get();
        $resolved = 0;
        $failed = 0;

        foreach ($errors as $error) {
            if ($ingestionService->retryError($error)) {
                $resolved++;
            } else {
                $failed++;
            }
        }

        return response()->json([
            'message' => "Retried {$errors->count()} error(s): {$resolved} resolved, {$failed} still failing.",
            'resolved' => $resolved,
            'failed' => $failed,
        ]);
    }

    public function dismissErrors(Request $request, string $uuid): JsonResponse
    {
        $job = ScrapingJob::where('job_uuid', $uuid)->firstOrFail();
        $validated = $request->validate([
            'error_ids' => 'nullable|array',
            'error_ids.*' => 'integer',
        ]);

        $query = $job->errors()->where('status', 'pending');
        if (!empty($validated['error_ids'])) {
            $query->whereIn('id', $validated['error_ids']);
        }

        $updated = $query->update(['status' => 'dismissed']);

        return response()->json([
            'message' => "Dismissed {$updated} error(s).",
            'dismissed' => $updated,
        ]);
    }

    public function downloadErrors(string $uuid)
    {
        $job = ScrapingJob::where('job_uuid', $uuid)->firstOrFail();
        $path = $job->error_log_path;

        if (!$path || !File::exists($path)) {
            $lines = $job->errors()->get()->map(fn (ScrapingJobError $e) => json_encode([
                'id' => $e->id,
                'entity_type' => $e->entity_type,
                'identifier' => $e->identifier,
                'status' => $e->status,
                'attempts' => $e->attempts,
                'error' => $e->error_message,
                'payload' => $e->payload,
            ], JSON_UNESCAPED_UNICODE))->implode("\n");

            return response($lines, 200, [
                'Content-Type' => 'application/x-ndjson',
                'Content-Disposition' => "attachment; filename=\"scraper-errors-{$job->job_uuid}.jsonl\"",
            ]);
        }

        return response()->download($path, "scraper-errors-{$job->job_uuid}.jsonl", [
            'Content-Type' => 'application/x-ndjson',
        ]);
    }
}
