<?php

use Illuminate\Support\Facades\Route;

// Health Probes for Kubernetes / Docker / Monitoring
Route::get('/health/live', [\App\Http\Controllers\HealthCheckController::class, 'live']);
Route::get('/health/ready', [\App\Http\Controllers\HealthCheckController::class, 'ready']);

// React SPA entry point
Route::view('/{any}', 'app')
    ->where('any', '.*')
    ->name('react-app');
