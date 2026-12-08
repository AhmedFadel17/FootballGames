<?php

use App\Models\AppVersion;

test('artisan app:release command creates active app version and deactivates prior', function () {
    // Initial active version
    AppVersion::create([
        'platform' => 'android',
        'min_version' => '1.0.0',
        'latest_version' => '1.0.0+1',
        'force_update' => false,
        'update_url' => 'https://example.com',
        'is_active' => true,
    ]);

    $this->artisan('app:release 1.0.0+2 --platform=android --notes="Sprint 4 QA build" --notify-topic=staging_announcements')
        ->expectsOutputToContain('Registering release [1.0.0+2]')
        ->assertExitCode(0);

    $old = AppVersion::where('latest_version', '1.0.0+1')->first();
    $new = AppVersion::where('latest_version', '1.0.0+2')->first();

    expect($old->is_active)->toBeFalse();
    expect($new->is_active)->toBeTrue();
    expect($new->release_notes)->toBe('Sprint 4 QA build');
});

