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

        $jobRecord->update([
            'status' => 'running',
            'stage' => 'starting',
            'progress' => 5,
        ]);
        ScraperProgressUpdated::dispatch($jobRecord->job_uuid, 5, 'starting', 'Process initialized');

        $projectPath = env('SCRAPER_PROJECT_PATH', base_path('../FootballDB'));
        $pythonBinary = env('SCRAPER_PYTHON_PATH', 'python');

        // Build CLI command arguments
        $cmd = [
            $pythonBinary,
            '-m', 'cli.runner',
            '--mode', $jobRecord->mode,
            '--target', $jobRecord->target_type,
            '--json-events',
        ];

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

        $cmdString = implode(' ', array_map('escapeshellarg', $cmd));
        Log::info("Executing scraper CLI: {$cmdString}");

        $descriptorSpec = [
            0 => ['pipe', 'r'],
            1 => ['pipe', 'w'],
            2 => ['pipe', 'w'],
        ];

        $process = proc_open($cmdString, $descriptorSpec, $pipes, $projectPath);
        if (!is_resource($process)) {
            $jobRecord->update([
                'status' => 'failed',
                'error_message' => 'Could not initiate proc_open for scraper',
            ]);
            return;
        }

        fclose($pipes[0]);
        $logOutput = '';

        while (!feof($pipes[1])) {
            $line = fgets($pipes[1]);
            if ($line === false) {
                break;
            }

            $logOutput .= $line;

            // Check for JSON event delimiter
            if (preg_match('/__JSON_EVENT__(.*?)__END_EVENT__/', $line, $matches)) {
                $eventData = json_decode($matches[1], true);
                if ($eventData && isset($eventData['progress'])) {
                    $jobRecord->update([
                        'progress' => (int) $eventData['progress'],
                        'stage' => $eventData['stage'] ?? $jobRecord->stage,
                    ]);

                    ScraperProgressUpdated::dispatch(
                        $jobRecord->job_uuid,
                        (int) $eventData['progress'],
                        $eventData['stage'] ?? 'running',
                        $eventData['message'] ?? '',
                        $eventData['data'] ?? null
                    );
                }
            }
        }

        $stderr = stream_get_contents($pipes[2]);
        fclose($pipes[1]);
        fclose($pipes[2]);

        $exitCode = proc_close($process);

        if ($exitCode === 0) {
            // If auto-sync requested, ingest to database
            if ($jobRecord->auto_sync) {
                ScraperProgressUpdated::dispatch($jobRecord->job_uuid, 90, 'syncing', 'Syncing formatted records to PostgreSQL...');
                $ingestionService->syncAll();
            }

            $jobRecord->update([
                'status' => 'completed',
                'progress' => 100,
                'stage' => 'completed',
                'log_output' => $logOutput,
            ]);

            ScraperProgressUpdated::dispatch($jobRecord->job_uuid, 100, 'completed', 'Scraper job completed successfully');
        } else {
            $jobRecord->update([
                'status' => 'failed',
                'stage' => 'failed',
                'log_output' => $logOutput . "\nSTDERR:\n" . $stderr,
                'error_message' => "Process exited with code {$exitCode}: {$stderr}",
            ]);

            ScraperProgressUpdated::dispatch($jobRecord->job_uuid, 100, 'failed', "Process failed: {$stderr}");
        }
    }
}
