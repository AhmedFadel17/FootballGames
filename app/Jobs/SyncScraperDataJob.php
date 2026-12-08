<?php

namespace App\Jobs;

use App\Events\ScraperProgressUpdated;
use App\Models\Core\ScrapingJob;
use App\Services\Scraper\DataIngestionService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class SyncScraperDataJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $jobId;
    public int $timeout = 3600;

    public function __construct(int $jobId)
    {
        $this->jobId = $jobId;
    }

    public function handle(DataIngestionService $ingestionService): void
    {
        $jobRecord = ScrapingJob::find($this->jobId);
        if (!$jobRecord || $jobRecord->status === 'cancelled') {
            return;
        }

        $jobRecord->update([
            'status' => 'running',
            'stage' => 'syncing',
            'progress' => 5,
        ]);
        $this->safeBroadcast($jobRecord->job_uuid, 5, 'syncing', 'Starting PostgreSQL synchronization...');

        $logLines = ['[sync] Starting database synchronization...'];

        try {
            $summary = $ingestionService->syncTarget(
                $jobRecord->target_type ?: 'all',
                $jobRecord->target_identifier,
                function (int $progress, string $stage, string $message) use ($jobRecord, &$logLines): void {
                    $logLines[] = "[sync] {$message}";
                    $jobRecord->update([
                        'progress' => $progress,
                        'stage' => $stage,
                    ]);
                    $this->safeBroadcast($jobRecord->job_uuid, $progress, $stage, $message);
                }
            );

            $totalSynced = 0;
            foreach ($summary as $key => $val) {
                if (is_int($val)) {
                    $totalSynced += $val;
                }
            }

            $logLines[] = '[sync] Completed synchronization: ' . json_encode($summary);

            $jobRecord->update([
                'status' => 'completed',
                'progress' => 100,
                'stage' => 'completed',
                'records_scraped' => $totalSynced,
                'sync_summary' => $summary,
                'log_output' => implode("\n", $logLines),
            ]);

            $this->safeBroadcast($jobRecord->job_uuid, 100, 'completed', 'Database synchronization completed.', [
                'sync_summary' => $summary,
                'records_scraped' => $totalSynced,
            ]);
        } catch (\Throwable $e) {
            Log::error("SyncScraperDataJob failed: {$e->getMessage()}");
            $logLines[] = "[ERROR] {$e->getMessage()}";

            $jobRecord->update([
                'status' => 'failed',
                'stage' => 'failed',
                'error_message' => $e->getMessage(),
                'log_output' => implode("\n", $logLines),
            ]);

            $this->safeBroadcast($jobRecord->job_uuid, 100, 'failed', "Sync failed: {$e->getMessage()}");
            throw $e;
        }
    }

    protected function safeBroadcast(string $jobUuid, int $progress, string $stage, string $message, ?array $payload = null): void
    {
        try {
            ScraperProgressUpdated::dispatch($jobUuid, $progress, $stage, $message, $payload);
        } catch (\Throwable $e) {
            Log::warning("ScraperProgressUpdated broadcast skipped: {$e->getMessage()}");
        }
    }
}
