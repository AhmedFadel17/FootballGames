<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\Security\PiiSanitizer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class TelemetryLogController extends Controller
{
    /**
     * Batch log ingestion from frontend or mobile client apps.
     * Sanitizes payloads and writes to standard structured channel.
     */
    public function ingest(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'logs' => 'required|array|max:50',
            'logs.*.level' => 'required|string|in:debug,info,warning,warn,error,fatal',
            'logs.*.message' => 'required|string|max:1000',
            'logs.*.context' => 'nullable|array',
            'logs.*.timestamp' => 'nullable|string',
            'platform' => 'nullable|string|max:30',
            'app_version' => 'nullable|string|max:30',
        ]);

        $platform = $validated['platform'] ?? 'unknown';
        $appVersion = $validated['app_version'] ?? 'unknown';
        $ip = $request->ip();
        $correlationId = $request->header('X-Correlation-ID', 'client-log');

        foreach ($validated['logs'] as $entry) {
            $level = strtolower($entry['level']);
            if ($level === 'warn') {
                $level = 'warning';
            }

            $context = PiiSanitizer::sanitize($entry['context'] ?? []);
            $context['client_platform'] = $platform;
            $context['client_app_version'] = $appVersion;
            $context['correlation_id'] = $correlationId;
            $context['client_ip'] = $ip;

            Log::channel('daily')->log(
                $level,
                "[Client Telemetry - {$platform}] " . $entry['message'],
                $context
            );
        }

        return response()->json([
            'message' => 'Logs ingested successfully.',
            'status' => 200,
        ]);
    }
}

