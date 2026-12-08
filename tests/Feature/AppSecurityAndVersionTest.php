<?php

use App\Models\AppVersion;
use App\Services\Security\PiiSanitizer;

test('pii sanitizer redacts sensitive fields and tokens', function () {
    $payload = [
        'email' => 'player@example.com',
        'password' => 'secretPass123',
        'token' => 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9',
        'auth_header' => 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9',
        'profile' => [
            'username' => 'messi10',
            'credit_card' => '4111222233334444',
            'nested_secret' => 'confidential',
        ]
    ];

    $sanitized = PiiSanitizer::sanitize($payload);

    expect($sanitized['password'])->toBe('***REDACTED***')
        ->and($sanitized['token'])->toBe('***REDACTED***')
        ->and($sanitized['profile']['credit_card'])->toBe('***REDACTED***')
        ->and($sanitized['profile']['nested_secret'])->toBe('***REDACTED***')
        ->and($sanitized['profile']['username'])->toBe('messi10')
        ->and($sanitized['email'])->toBe('player@example.com');
});

test('app version model evaluates update requirements accurately', function () {
    $versionPolicy = new AppVersion([
        'platform' => 'android',
        'min_version' => '1.5.0',
        'latest_version' => '2.0.0',
        'force_update' => false,
        'update_url' => 'https://play.google.com/store/apps/details?id=com.footballgames',
    ]);

    // Client version 1.2.0 is below min_version 1.5.0 -> update required (forced)
    $evalBelowMin = $versionPolicy->evaluateUpdateRequirement('1.2.0');
    expect($evalBelowMin['update_required'])->toBeTrue()
        ->and($evalBelowMin['force_update'])->toBeTrue()
        ->and($evalBelowMin['update_available'])->toBeTrue();

    // Client version 1.6.0 is above min_version but below latest 2.0.0 -> optional update
    $evalOptional = $versionPolicy->evaluateUpdateRequirement('1.6.0');
    expect($evalOptional['update_required'])->toBeFalse()
        ->and($evalOptional['force_update'])->toBeFalse()
        ->and($evalOptional['update_available'])->toBeTrue();

    // Client version 2.0.0 is up to date
    $evalUpToDate = $versionPolicy->evaluateUpdateRequirement('2.0.0');
    expect($evalUpToDate['update_available'])->toBeFalse()
        ->and($evalUpToDate['update_required'])->toBeFalse();
});

