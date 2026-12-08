<?php

namespace App\Services\Scraper;

use App\Events\ScraperProgressUpdated;
use App\Jobs\ExecuteScraperJob;
use App\Jobs\SyncScraperDataJob;
use App\Models\Core\ScrapingJob;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class ScraperExecutionService
{
    /**
     * Dispatch a new scraping or formatting job.
     */
    public function dispatchJob(array $params): ScrapingJob
    {
        $startYear = $params['start_year'] ?? (int) date('Y');
        $endYear = $params['end_year'] ?? $startYear;

        $job = ScrapingJob::create([
            'job_uuid' => (string) Str::uuid(),
            'mode' => $params['mode'] ?? 'specific',
            'target_type' => $params['target_type'] ?? 'player',
            'target_identifier' => $params['slug'] ?? null,
            'competition' => $params['competition'] ?? null,
            'season_range' => "{$startYear}-{$endYear}",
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

    /**
     * Dispatch an asynchronous PostgreSQL synchronization job.
     */
    public function dispatchSyncJob(?string $targetType = 'all', ?string $identifier = null): ScrapingJob
    {
        $job = ScrapingJob::create([
            'job_uuid' => (string) Str::uuid(),
            'mode' => 'sync',
            'target_type' => $targetType ?: 'all',
            'target_identifier' => $identifier,
            'auto_format' => false,
            'auto_sync' => true,
            'status' => 'pending',
            'progress' => 0,
            'stage' => 'queued',
        ]);

        SyncScraperDataJob::dispatch($job->id);

        return $job;
    }

    /**
     * Cancel a pending or running scraping job, terminating its OS process tree if active.
     */
    public function cancelJob(ScrapingJob $job): ScrapingJob
    {
        if (in_array($job->status, ['completed', 'failed', 'cancelled'], true)) {
            return $job;
        }

        $pid = $job->process_pid;
        if ($job->status === 'running' && $pid) {
            $this->terminateProcessTree((int) $pid);
        }

        $job->update([
            'status' => 'cancelled',
            'stage' => 'cancelled',
            'process_pid' => null,
        ]);

        $this->safeBroadcast(
            $job->job_uuid,
            (int) $job->progress,
            'cancelled',
            'Job cancelled by administrator.'
        );

        return $job->fresh();
    }

    /**
     * Broadcast scraper progress without failing jobs if Reverb is offline.
     */
    protected function safeBroadcast(string $jobUuid, int $progress, string $stage, string $message, ?array $payload = null): void
    {
        try {
            ScraperProgressUpdated::dispatch($jobUuid, $progress, $stage, $message, $payload);
        } catch (\Throwable $e) {
            Log::warning("ScraperProgressUpdated broadcast skipped: {$e->getMessage()}");
        }
    }

    /**
     * Terminate a running subprocess tree safely on Windows and POSIX.
     */
    protected function terminateProcessTree(int $pid): void
    {
        if ($pid <= 0) {
            return;
        }

        try {
            if (PHP_OS_FAMILY === 'Windows') {
                $output = [];
                $exitCode = 0;
                @exec("taskkill /F /T /PID {$pid} 2>&1", $output, $exitCode);
                Log::info("Attempted Windows taskkill for scraper PID {$pid} (exit={$exitCode})");
            } elseif (function_exists('posix_kill')) {
                @posix_kill($pid, 15);
                Log::info("Sent SIGTERM to scraper PID {$pid}");
            }
        } catch (\Throwable $e) {
            Log::warning("Failed terminating scraper PID {$pid}: {$e->getMessage()}");
        }
    }

    /**
     * Run pre-flight diagnostics verifying the local FootballDB scraper runtime.
     */
    public function checkHealth(): array
    {
        $projectPath = (string) config('scraper.project_path', base_path('../FootballDB'));
        $pythonBinary = (string) config('scraper.python_path', 'python');
        $registryFile = rtrim($projectPath, '/\\') . DIRECTORY_SEPARATOR . 'scrapers' . DIRECTORY_SEPARATOR . 'competitions_registry.json';
        $formattedDir = rtrim($projectPath, '/\\') . DIRECTORY_SEPARATOR . 'output' . DIRECTORY_SEPARATOR . 'formatted';

        // 1. Project path
        $projectExists = File::isDirectory($projectPath);
        $checks = [
            'project_path' => [
                'ok' => $projectExists,
                'path' => $projectPath,
                'message' => $projectExists ? 'FootballDB directory found.' : "Directory not found: {$projectPath}",
            ],
        ];

        // 2. Competition registry JSON
        $registryOk = false;
        $competitionsCount = 0;
        $registryMsg = "Registry file not found: {$registryFile}";
        if ($projectExists && File::exists($registryFile)) {
            $decoded = json_decode(File::get($registryFile), true);
            if (is_array($decoded) && isset($decoded['competitions']) && is_array($decoded['competitions'])) {
                $registryOk = true;
                $competitionsCount = count($decoded['competitions']);
                $registryMsg = "Loaded {$competitionsCount} competitions.";
            } else {
                $registryMsg = 'Registry JSON is malformed or missing competitions key.';
            }
        }
        $checks['registry'] = [
            'ok' => $registryOk,
            'path' => $registryFile,
            'competitions_count' => $competitionsCount,
            'message' => $registryMsg,
        ];

        // 3. Python binary version
        $pythonOk = false;
        $pythonVersion = null;
        $pythonMsg = "Unable to execute Python binary '{$pythonBinary}'.";
        $verResult = $this->runQuickCommand([$pythonBinary, '--version'], $projectExists ? $projectPath : base_path());
        if ($verResult['exit_code'] === 0) {
            $pythonOk = true;
            $pythonVersion = trim($verResult['output']);
            $pythonMsg = $pythonVersion ?: 'Python available.';
        } else {
            $pythonMsg = trim($verResult['output']) ?: $pythonMsg;
        }
        $checks['python'] = [
            'ok' => $pythonOk,
            'binary' => $pythonBinary,
            'version' => $pythonVersion,
            'message' => $pythonMsg,
        ];

        // 4. Required Python modules & cli.runner import
        $importsOk = false;
        $importsMsg = 'Skipped because Python or FootballDB directory is unavailable.';
        $requiredModules = ['bs4', 'requests', 'cli.runner', 'formatters.pipeline'];
        if ($pythonOk && $projectExists) {
            $importCode = 'import bs4, requests, cli.runner, formatters.pipeline; print("OK")';
            $impResult = $this->runQuickCommand([$pythonBinary, '-c', $importCode], $projectPath);
            if ($impResult['exit_code'] === 0 && str_contains($impResult['output'], 'OK')) {
                $importsOk = true;
                $importsMsg = 'All required scraper modules imported cleanly.';
            } else {
                $importsMsg = trim($impResult['output']) ?: 'Failed importing required Python scraper modules.';
            }
        }
        $checks['imports'] = [
            'ok' => $importsOk,
            'modules' => $requiredModules,
            'message' => $importsMsg,
        ];

        // 5. Formatted output directory writability
        $formattedOk = false;
        $formattedMsg = "Formatted output directory missing: {$formattedDir}";
        if ($projectExists) {
            if (!File::isDirectory($formattedDir)) {
                @File::makeDirectory($formattedDir, 0755, true);
            }
            if (File::isDirectory($formattedDir) && is_writable($formattedDir)) {
                $formattedOk = true;
                $formattedMsg = 'Formatted output directory is writable.';
            } else {
                $formattedMsg = "Formatted output directory is not writable: {$formattedDir}";
            }
        }
        $checks['formatted_dir'] = [
            'ok' => $formattedOk,
            'path' => $formattedDir,
            'writable' => $formattedOk,
            'message' => $formattedMsg,
        ];

        // 6. Queue configuration
        $queueConnection = (string) config('queue.default', 'sync');
        $checks['queue'] = [
            'ok' => true,
            'connection' => $queueConnection,
            'message' => "Queue connection configured: {$queueConnection}",
        ];

        $ready = $checks['project_path']['ok']
            && $checks['registry']['ok']
            && $checks['python']['ok']
            && $checks['imports']['ok']
            && $checks['formatted_dir']['ok'];

        return [
            'ready' => $ready,
            'checks' => $checks,
            'checked_at' => now()->toIso8601String(),
        ];
    }

    /**
     * Execute a short diagnostic command safely using proc_open with array argv.
     */
    protected function runQuickCommand(array $cmd, string $cwd): array
    {
        $descriptorSpec = [
            0 => ['pipe', 'r'],
            1 => ['pipe', 'w'],
            2 => ['pipe', 'w'],
        ];

        $process = @proc_open($cmd, $descriptorSpec, $pipes, $cwd);
        if (!is_resource($process)) {
            return ['exit_code' => 1, 'output' => 'Failed to start diagnostic process.'];
        }

        fclose($pipes[0]);
        $stdout = stream_get_contents($pipes[1]) ?: '';
        $stderr = stream_get_contents($pipes[2]) ?: '';
        fclose($pipes[1]);
        fclose($pipes[2]);

        $exitCode = proc_close($process);

        return [
            'exit_code' => $exitCode,
            'output' => trim($stdout . "\n" . $stderr),
        ];
    }
}
