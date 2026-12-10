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

class ExecuteScraperJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $jobId;
    public int $timeout = 3600; // 1 hour max

    public function __construct(int $jobId)
    {
        $this->jobId = $jobId;
    }

    public function handle(DataIngestionService $ingestionService): void
    {
        $jobRecord = ScrapingJob::find($this->jobId);
        if (!$jobRecord) {
            return;
        }

        // Skip execution if cancelled while pending in queue
        if ($jobRecord->status === 'cancelled') {
            return;
        }

        $jobRecord->update([
            'status' => 'running',
            'stage' => 'starting',
            'progress' => 5,
        ]);
        $this->safeBroadcast($jobRecord->job_uuid, 5, 'starting', 'Process initialized');

        $projectPath = (string) config('scraper.project_path', base_path('../FootballDB'));
        $pythonBinary = (string) config('scraper.python_path', 'python');
        $usePlaywright = (bool) config('scraper.use_playwright', false);

        // Build CLI command arguments
        $cmd = [
            $pythonBinary,
            '-m', 'cli.runner',
            '--mode', $jobRecord->mode,
            '--target', $jobRecord->target_type,
            '--json-events',
        ];

        if ($usePlaywright) {
            $cmd[] = '--playwright';
        }

        if ($jobRecord->target_identifier) {
            $cmd[] = '--slug';
            $cmd[] = $jobRecord->target_identifier;
        }

        if ($jobRecord->competition) {
            $cmd[] = '--competition';
            $cmd[] = $jobRecord->competition;
        }

        if ($jobRecord->season_range) {
            $parts = explode('-', $jobRecord->season_range);
            if (count($parts) === 2) {
                $cmd[] = '--start-year';
                $cmd[] = $parts[0];
                $cmd[] = '--end-year';
                $cmd[] = $parts[1];
            }
        }

        if (!empty($jobRecord->fields) && is_array($jobRecord->fields)) {
            $cmd[] = '--fields';
            foreach ($jobRecord->fields as $f) {
                $cmd[] = $f;
            }
        }

        if ($jobRecord->auto_format) {
            $cmd[] = '--auto-format';
        }

        Log::info('Executing scraper CLI: ' . implode(' ', $cmd));

        $stderrFile = tempnam(sys_get_temp_dir(), 'scraper_err_');
        $descriptorSpec = [
            0 => ['pipe', 'r'],
            1 => ['pipe', 'w'],
            2 => ['file', $stderrFile, 'w'],
        ];

        $process = proc_open($cmd, $descriptorSpec, $pipes, $projectPath);
        if (!is_resource($process)) {
            @unlink($stderrFile);
            $jobRecord->update([
                'status' => 'failed',
                'stage' => 'failed',
                'process_pid' => null,
                'error_message' => 'Could not initiate proc_open for scraper',
            ]);
            $this->safeBroadcast($jobRecord->job_uuid, 100, 'failed', 'Could not initiate scraper subprocess');
            return;
        }

        $procStatus = proc_get_status($process);
        if (!empty($procStatus['pid'])) {
            $jobRecord->update(['process_pid' => (int) $procStatus['pid']]);
        }

        fclose($pipes[0]);
        $logOutput = '';
        $recordsScraped = 0;

        while (!feof($pipes[1])) {
            $line = fgets($pipes[1]);
            if ($line === false) {
                break;
            }

            $logOutput .= $line;

            // Check for JSON event delimiter
            if (preg_match('/__JSON_EVENT__(.*?)__END_EVENT__/', $line, $matches)) {
                $eventData = json_decode($matches[1], true);
                if (is_array($eventData)) {
                    if (isset($eventData['data']['records_scraped'])) {
                        $recordsScraped = (int) $eventData['data']['records_scraped'];
                    }

                    if (isset($eventData['progress'])) {
                        $jobRecord->refresh();
                        if ($jobRecord->status !== 'cancelled') {
                            $jobRecord->update([
                                'progress' => (int) $eventData['progress'],
                                'stage' => $eventData['stage'] ?? $jobRecord->stage,
                                'records_scraped' => $recordsScraped,
                                'log_output' => $logOutput,
                            ]);

                            $this->safeBroadcast(
                                $jobRecord->job_uuid,
                                (int) $eventData['progress'],
                                $eventData['stage'] ?? 'running',
                                $eventData['message'] ?? '',
                                $eventData['data'] ?? null
                            );
                        }
                    }
                }
            }
        }

        fclose($pipes[1]);

        $exitCode = proc_close($process);
        $stderr = file_exists($stderrFile) ? (file_get_contents($stderrFile) ?: '') : '';
        @unlink($stderrFile);

        // Refresh from DB to respect any external cancellation during execution
        $jobRecord->refresh();
        if ($jobRecord->status === 'cancelled') {
            $jobRecord->update([
                'process_pid' => null,
                'records_scraped' => $recordsScraped,
                'log_output' => $logOutput . ($stderr !== '' ? "\nSTDERR:\n" . $stderr : ''),
            ]);
            return;
        }

        if ($exitCode === 0) {
            $syncSummary = null;
            // If auto-sync requested, ingest to database
            if ($jobRecord->auto_sync) {
                $jobRecord->update([
                    'progress' => 90,
                    'stage' => 'syncing',
                    'process_pid' => null,
                ]);
                $this->safeBroadcast($jobRecord->job_uuid, 90, 'syncing', 'Syncing formatted records to PostgreSQL...');
                $syncSummary = method_exists($ingestionService, 'syncTarget')
                    ? $ingestionService->syncTarget(
                        $jobRecord->mode === 'specific' ? $jobRecord->target_type : 'all',
                        $jobRecord->mode === 'specific' ? $jobRecord->target_identifier : null
                    )
                    : $ingestionService->syncAll();
            }

            $jobRecord->update([
                'status' => 'completed',
                'progress' => 100,
                'stage' => 'completed',
                'process_pid' => null,
                'records_scraped' => $recordsScraped,
                'sync_summary' => $syncSummary,
                'log_output' => $logOutput,
            ]);

            $this->safeBroadcast($jobRecord->job_uuid, 100, 'completed', 'Scraper job completed successfully', [
                'records_scraped' => $recordsScraped,
                'sync_summary' => $syncSummary,
            ]);
        } else {
            $jobRecord->update([
                'status' => 'failed',
                'stage' => 'failed',
                'process_pid' => null,
                'records_scraped' => $recordsScraped,
                'log_output' => $logOutput . "\nSTDERR:\n" . $stderr,
                'error_message' => "Process exited with code {$exitCode}: {$stderr}",
            ]);

            $this->safeBroadcast($jobRecord->job_uuid, 100, 'failed', "Process failed: {$stderr}");
        }
    }

    public function failed(\Throwable $exception): void
    {
        $jobRecord = ScrapingJob::find($this->jobId);
        if (!$jobRecord || in_array($jobRecord->status, ['completed', 'cancelled'], true)) {
            return;
        }

        $message = $exception->getMessage() ?: 'Scraper job failed unexpectedly.';
        $jobRecord->update([
            'status' => 'failed',
            'stage' => 'failed',
            'process_pid' => null,
            'error_message' => $message,
        ]);

        $this->safeBroadcast($jobRecord->job_uuid, 100, 'failed', $message);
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
