<?php

namespace App\Services\Scraper;

use App\Events\ScraperProgressUpdated;
use App\Jobs\ExecuteScraperJob;
use App\Models\Core\ScrapingJob;
use Illuminate\Support\Str;

class ScraperExecutionService
{
    /**
     * Dispatch a new scraping job.
     */
    public function dispatchJob(array $params): ScrapingJob
    {
        $job = ScrapingJob::create([
            'job_uuid' => (string) Str::uuid(),
            'mode' => $params['mode'] ?? 'specific',
            'target_type' => $params['target_type'] ?? 'player',
            'target_identifier' => $params['slug'] ?? null,
            'competition' => $params['competition'] ?? null,
            'season_range' => ($params['start_year'] ?? 2025) . '-' . ($params['end_year'] ?? 2025),
            'fields' => $params['fields'] ?? ['all'],
            'auto_format' => $params['auto_format'] ?? true,
            'auto_sync' => $params['auto_sync'] ?? false,
            'status' => 'pending',
            'progress' => 0,
            'stage' => 'queued',
        ]);

        ExecuteScraperJob::dispatch($job->id);

        return $job;
    }
}
