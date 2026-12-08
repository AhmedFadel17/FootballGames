<?php

namespace App\Http\Middleware;

use App\Services\Security\PiiSanitizer;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class SecureRequestLoggingMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $startTime = microtime(true);
        $correlationId = $request->header('X-Correlation-ID') ?? 'N/A';

        $response = $next($request);

        $durationMs = round((microtime(true) - $startTime) * 1000, 2);

        // Filter out static assets or noisy pulse routes if any
        if ($this->shouldSkipLogging($request)) {
            return $response;
        }

        $logData = [
            'correlation_id' => $correlationId,
            'method' => $request->method(),
            'url' => $request->fullUrl(),
            'status' => $response->getStatusCode(),
            'duration_ms' => $durationMs,
            'ip' => $request->ip(),
            'user_id' => $request->user()?->id,
            'user_agent' => $request->userAgent(),
            'request_payload' => PiiSanitizer::sanitize($request->except(['_token'])),
        ];

        if ($response->getStatusCode() >= 500) {
            Log::channel('daily')->error('Server Error Response', $logData);
        } elseif ($response->getStatusCode() >= 400) {
            Log::channel('daily')->warning('Client Error Response', $logData);
        } else {
            Log::channel('daily')->info('HTTP Request Handled', $logData);
        }

        return $response;
    }

    protected function shouldSkipLogging(Request $request): bool
    {
        $path = $request->path();
        return str_starts_with($path, '_debugbar') ||
               str_starts_with($path, 'livewire') ||
               str_starts_with($path, 'build/') ||
               str_ends_with($path, '.js') ||
               str_ends_with($path, '.css') ||
               str_ends_with($path, '.ico');
    }
}

