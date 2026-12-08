<?php

namespace App\Shared;

use Illuminate\Support\Facades\App;

class Environment
{
    public const DEVELOPMENT = 'local';
    public const STAGING = 'staging';
    public const PRODUCTION = 'production';
    public const TESTING = 'testing';

    /**
     * Get the active application environment name.
     */
    public static function current(): string
    {
        return App::environment();
    }

    /**
     * Check if currently running in production.
     */
    public static function isProduction(): bool
    {
        return App::environment(self::PRODUCTION);
    }

    /**
     * Check if currently running in staging.
     */
    public static function isStaging(): bool
    {
        return App::environment(self::STAGING);
    }

    /**
     * Check if currently running in development / local.
     */
    public static function isDevelopment(): bool
    {
        return App::environment([self::DEVELOPMENT, 'development']);
    }

    /**
     * Check if currently running in testing.
     */
    public static function isTesting(): bool
    {
        return App::environment(self::TESTING);
    }

    /**
     * Check whether development mocks (e.g. mock FCM, mock OAuth) are permitted.
     */
    public static function allowsMocking(): bool
    {
        return self::isDevelopment() || self::isTesting();
    }

    /**
     * Return normalized base URL for the backend API.
     */
    public static function getApiUrl(): string
    {
        $appUrl = rtrim(config('app.url', 'http://localhost:8000'), '/');
        return "{$appUrl}/api";
    }

    /**
     * Return frontend web SPA URL based on environment.
     */
    public static function getWebUrl(): string
    {
        return match (self::current()) {
            self::PRODUCTION => 'https://footballgames.app',
            self::STAGING => 'https://staging.footballgames.app',
            default => 'http://localhost:5173',
        };
    }
}

