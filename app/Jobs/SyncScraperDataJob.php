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
use Illuminate\Support\Facades\Cache;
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

        $errorLogPath = $jobRecord->error_log_path
            ?: storage_path("app/scraper-errors/job-{$jobRecord->job_uuid}.jsonl");

        Cache::forget("scraper:pause:{$jobRecord->job_uuid}");

        $jobRecord->update([
            'status' => 'running',
            'stage' => $jobRecord->checkpoint['stage'] ?? 'syncing',
            'progress' => max(5, (int) $jobRecord->progress),
            'error_log_path' => $errorLogPath,
        ]);
        $this->safeBroadcast($jobRecord->job_uuid, max(5, (int) $jobRecord->progress), 'syncing', 'Starting PostgreSQL synchronization...');

        $logLines = $jobRecord->log_output
            ? explode("\n", $jobRecord->log_output)
            : ['[sync] Starting database synchronization...'];

        try {
            $summary = $ingestionService->syncTarget(
                $jobRecord->target_type ?: 'all',
                $jobRecord->target_identifier,
                null,
                [
                    'job_id' => $jobRecord->id,
                    'error_log_path' => $errorLogPath,
                    'checkpoint' => $jobRecord->checkpoint ?? [],
                    'shouldStop' => function () use ($jobRecord): ?string {
                        if (Cache::get("scraper:pause:{$jobRecord->job_uuid}")) {
                            return 'paused';
                        }
                        $fresh = ScrapingJob::whereKey($jobRecord->id)->value('status');
                        if (in_array($fresh, ['paused', 'pausing', 'cancelled'], true)) {
                            return $fresh === 'cancelled' ? 'cancelled' : 'paused';
                        }
                        return null;
                    },
                    'onCheckpoint' => function (array $checkpoint, int $progress, string $stage, string $message) use ($jobRecord, &$logLines): void {
                        $logLines[] = "[sync:{$stage}] {$message}";
                        $jobRecord->update([
                            'progress' => $progress,
                            'stage' => $stage,
                            'checkpoint' => $checkpoint,
                            'log_output' => implode("\n", $logLines),
                        ]);
                        $this->safeBroadcast($jobRecord->job_uuid, $progress, $stage, $message, [
                            'checkpoint' => $checkpoint,
                        ]);
                    },
                ]
            );

            $stopped = $summary['_stopped'] ?? null;
            $checkpoint = $summary['_checkpoint'] ?? $jobRecord->checkpoint;
            $errorCount = (int) ($summary['_error_count'] ?? 0);
            unset($summary['_stopped'], $summary['_checkpoint'], $summary['_error_count']);

            if ($stopped === 'paused' || $stopped === 'cancelled') {
                $logLines[] = "[sync] Job {$stopped} cleanly at stage " . ($checkpoint['stage'] ?? 'unknown');
                $jobRecord->update([
                    'status' => $stopped,
                    'stage' => $checkpoint['stage'] ?? $jobRecord->stage,
                    'checkpoint' => $checkpoint,
                    'log_output' => implode("\n", $logLines),
                ]);
                $this->safeBroadcast($jobRecord->job_uuid, (int) $jobRecord->progress, $stopped, "Sync {$stopped}.", [
                    'checkpoint' => $checkpoint,
                ]);
                return;
            }

            $totalSynced = 0;
            foreach ($summary as $key => $val) {
                if (is_int($val)) {
                    $totalSynced += $val;
                }
            }

            $finalStatus = $errorCount > 0 ? 'completed_with_errors' : 'completed';
            $logLines[] = "[sync] Finished ({$finalStatus}): " . json_encode($summary);

            $jobRecord->update([
                'status' => $finalStatus,
                'progress' => 100,
                'stage' => 'completed',
                'records_scraped' => $totalSynced,
                'sync_summary' => $summary,
                'checkpoint' => $checkpoint,
                'log_output' => implode("\n", $logLines),
            ]);

            $this->safeBroadcast($jobRecord->job_uuid, 100, $finalStatus, 'Database synchronization completed.', [
                'sync_summary' => $summary,
                'records_scraped' => $totalSynced,
                'checkpoint' => $checkpoint,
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

    public function failed(\Throwable $exception): void
    {
        $jobRecord = ScrapingJob::find($this->jobId);
        if (!$jobRecord || in_array($jobRecord->status, ['completed', 'completed_with_errors', 'paused', 'cancelled'], true)) {
            return;
        }
        $jobRecord->update([
            'status' => 'failed',
            'stage' => 'failed',
            'error_message' => $exception->getMessage() ?: 'Sync job failed unexpectedly.',
        ]);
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
