<?php

namespace App\Console\Commands;

use App\Shared\Environment;
use Illuminate\Console\Command;

class VerifyEnvironmentCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'env:verify {--strict : Enforce production constraints regardless of current environment}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Verify that all required environment variables and security constraints are satisfied';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $env = Environment::current();
        $isProd = Environment::isProduction() || $this->option('strict');
        $isStaging = Environment::isStaging();

        $this->info("Checking environment configuration for: [{$env}] (Strict: " . ($isProd ? 'YES' : 'NO') . ")");
        $this->newLine();

        $checks = [];
        $hasErrors = false;

        // 1. APP_KEY check
        $appKey = config('app.key');
        if (empty($appKey)) {
            $checks[] = ['APP_KEY', 'MISSING', 'FAIL', 'Application encryption key is empty'];
            $hasErrors = true;
        } elseif (str_contains($appKey, 'Placeholder') && $isProd) {
            $checks[] = ['APP_KEY', 'PLACEHOLDER', 'FAIL', 'Production cannot use a placeholder APP_KEY'];
            $hasErrors = true;
        } else {
            $checks[] = ['APP_KEY', 'Configured', 'OK', 'Valid key format'];
        }

        // 2. APP_DEBUG check
        $debug = config('app.debug');
        if ($isProd && $debug === true) {
            $checks[] = ['APP_DEBUG', 'true', 'FAIL', 'APP_DEBUG MUST be false in production!'];
            $hasErrors = true;
        } else {
            $checks[] = ['APP_DEBUG', $debug ? 'true' : 'false', 'OK', 'Appropriate for environment'];
        }

        // 3. Database configuration check
        $dbConn = config('database.default');
        $dbHost = config("database.connections.{$dbConn}.host");
        $dbName = config("database.connections.{$dbConn}.database");

        if (empty($dbHost) || empty($dbName)) {
            $checks[] = ['Database Config', "{$dbConn}://{$dbHost}/{$dbName}", 'FAIL', 'DB_HOST or DB_DATABASE missing'];
            $hasErrors = true;
        } else {
            $checks[] = ['Database Config', "{$dbConn}://{$dbHost}/{$dbName}", 'OK', 'Connection details present'];
        }

        // 4. Redis configuration check
        $redisHost = config('database.redis.default.host');
        if (empty($redisHost)) {
            $checks[] = ['Redis Config', 'MISSING', 'FAIL', 'REDIS_HOST not set'];
            $hasErrors = true;
        } else {
            $checks[] = ['Redis Config', "redis://{$redisHost}", 'OK', 'Redis configured'];
        }

        // 5. HMAC Secret security check
        $hmacSecret = config('services.hmac.secret', env('HMAC_SECRET'));
        if ($isProd) {
            if (empty($hmacSecret) || strlen($hmacSecret) < 32 || str_contains($hmacSecret, 'placeholder')) {
                $checks[] = ['HMAC_SECRET', 'INSUFFICIENT', 'FAIL', 'Production requires >= 32-char high-entropy HMAC_SECRET'];
                $hasErrors = true;
            } else {
                $checks[] = ['HMAC_SECRET', 'Configured', 'OK', 'Length satisfies >= 32-char requirement'];
            }
        } else {
            $checks[] = ['HMAC_SECRET', empty($hmacSecret) ? 'NOT SET' : 'Set', 'OK', 'Development mode'];
        }

        // 6. Firebase project check
        $firebaseProject = config('services.firebase.project_id', env('FIREBASE_PROJECT_ID'));
        $checks[] = ['FIREBASE_PROJECT_ID', $firebaseProject ?: 'NOT SET (Mock Mode)', 'OK', 'FCM target project'];

        // Render table
        $this->table(['Check Name', 'Value / State', 'Status', 'Notes'], $checks);

        if ($hasErrors) {
            $this->error('Environment pre-flight checks FAILED! Please rectify the issues above before booting.');
            return self::FAILURE;
        }

        $this->info('All environment pre-flight checks PASSED successfully.');
        return self::SUCCESS;
    }
}

