<?php

use App\Shared\Environment;
use Illuminate\Support\Facades\App;

test('environment helper detects testing environment correctly', function () {
    expect(Environment::isTesting())->toBeTrue();
    expect(Environment::isProduction())->toBeFalse();
    expect(Environment::allowsMocking())->toBeTrue();
    expect(Environment::getApiUrl())->toContain('/api');
});

test('env:verify command executes successfully in local/testing mode', function () {
    $this->artisan('env:verify')
        ->expectsOutputToContain('All environment pre-flight checks PASSED successfully.')
        ->assertExitCode(0);
});

