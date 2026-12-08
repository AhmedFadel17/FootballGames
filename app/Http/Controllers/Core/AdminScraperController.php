<?php

namespace App\Http\Controllers\Core;

use App\Http\Controllers\Controller;
use App\Models\Core\ScrapingJob;
use App\Services\Scraper\DataIngestionService;
use App\Services\Scraper\ScraperExecutionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;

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
     * Get scraper configuration: competitions, seasons, fields.
     */
    public function getConfig(): JsonResponse
    {
        $projectPath = env('SCRAPER_PROJECT_PATH', base_path('../FootballDB'));
        $registryFile = "{$projectPath}/scrapers/competitions_registry.json";

        $competitions = [];
        if (File::exists($registryFile)) {
            $regData = json_decode(File::get($registryFile), true);
            $competitions = $regData['competitions'] ?? [];
        }

        return response()->json([
            'competitions' => $competitions,
            'default_seasons' => range(2018, 2027),
            'target_types' => [
                ['value' => 'player', 'label' => 'Player Profile & Career'],
                ['value' => 'team', 'label' => 'Team Squad & Staff'],
                ['value' => 'standings', 'label' => 'Standings & Table'],
                ['value' => 'transfers', 'label' => 'Player Transfers'],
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
     * Launch a scrape job (bulk or specific).
     */
    public function run(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'mode' => 'required|in:bulk,specific,format',
            'target_type' => 'required|string',
            'slug' => 'nullable|string',
            'competition' => 'nullable|string',
            'start_year' => 'nullable|integer',
            'end_year' => 'nullable|integer',
            'fields' => 'nullable|array',
            'auto_format' => 'boolean',
            'auto_sync' => 'boolean',
        ]);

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
     * Cancel running job.
     */
    public function cancel(string $uuid): JsonResponse
    {
        $job = ScrapingJob::where('job_uuid', $uuid)->firstOrFail();
        $job->update(['status' => 'cancelled', 'stage' => 'cancelled']);
        return response()->json(['message' => 'Job marked as cancelled.']);
    }

    /**
     * Manual sync from formatted JSON into PostgreSQL.
     */
    public function syncToDatabase(): JsonResponse
    {
        $stats = $this->ingestionService->syncAll();
        return response()->json([
            'message' => 'Database synchronization completed.',
            'synced' => $stats,
        ]);
    }
}
