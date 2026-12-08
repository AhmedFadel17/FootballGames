<?php

namespace App\Console\Commands;

use App\Models\AppVersion;
use App\Services\Notification\FcmNotificationService;
use Illuminate\Console\Command;

class RegisterAppReleaseCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:release 
                            {version : The new version string (e.g. 1.0.0+2 or 1.0.1)}
                            {--platform=android : Target platform (android, ios, web)}
                            {--notes= : Release notes or changelog}
                            {--url= : Direct download URL or store link}
                            {--min-version= : Minimum supported version before force update}
                            {--force : Enforce mandatory force update for all older versions}
                            {--notify-topic= : Dispatch FCM push notification to topic (e.g. staging_announcements)}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Register a new application release version in the backend update matrix and optionally notify tester groups';

    /**
     * Execute the console command.
     */
    public function handle(FcmNotificationService $fcmService): int
    {
        $version = $this->argument('version');
        $platform = strtolower($this->option('platform'));
        $notes = $this->option('notes') ?: "Release {$version} available for testing.";
        $url = $this->option('url') ?: "https://appdistribution.firebase.google.com/testerapps";
        $force = (bool) $this->option('force');
        $minVersion = $this->option('min-version') ?: ($force ? $version : '1.0.0');
        $notifyTopic = $this->option('notify-topic');

        $this->info("Registering release [{$version}] for platform: [{$platform}]");

        // Deactivate older active records for this platform
        AppVersion::forPlatform($platform)->update(['is_active' => false]);

        $appVersion = AppVersion::create([
            'platform' => $platform,
            'min_version' => $minVersion,
            'latest_version' => $version,
            'force_update' => $force,
            'update_url' => $url,
            'release_notes' => $notes,
            'is_active' => true,
        ]);

        $this->info("App version record #{$appVersion->id} successfully saved to database.");

        // Optionally dispatch push notification to tester topic
        if ($notifyTopic) {
            $this->info("Dispatching FCM release announcement to topic: [{$notifyTopic}]...");
            $pushResult = $fcmService->sendToTopic(
                $notifyTopic,
                "🚀 New App Build Available: v{$version}",
                $notes,
                [
                    'type' => 'app_release',
                    'version' => $version,
                    'platform' => $platform,
                    'update_url' => $url,
                    'force_update' => $force ? 'true' : 'false',
                ]
            );

            if ($pushResult['success'] ?? false) {
                $this->info("Push notification successfully sent to topic: {$notifyTopic}");
            } else {
                $this->warn("Push notification warning: " . ($pushResult['error'] ?? 'Mock or deferred dispatch'));
            }
        }

        $this->table(
            ['ID', 'Platform', 'Latest Version', 'Min Version', 'Force Update', 'Active'],
            [[
                $appVersion->id,
                $appVersion->platform,
                $appVersion->latest_version,
                $appVersion->min_version,
                $appVersion->force_update ? 'YES' : 'NO',
                $appVersion->is_active ? 'YES' : 'NO',
            ]]
        );

        return self::SUCCESS;
    }
}

