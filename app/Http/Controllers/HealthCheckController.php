<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Redis;

class HealthCheckController extends Controller
{
    /**
     * Liveness probe (is container/server running).
     */
    public function live(): JsonResponse
    {
        return response()->json([
            'status' => 'healthy',
            'timestamp' => now()->toIso8601String(),
        ], 200);
    }

    /**
     * Readiness probe (can server communicate with DB & Redis).
     */
    public function ready(): JsonResponse
    {
        $checks = [
            'database' => false,
            'redis' => false,
        ];

        try {
            DB::select('SELECT 1');
            $checks['database'] = true;
        } catch (\Throwable $e) {
            $checks['database_error'] = $e->getMessage();
        }

        try {
            Redis::ping();
            $checks['redis'] = true;
        } catch (\Throwable $e) {
            $checks['redis_error'] = $e->getMessage();
        }

        $allHealthy = $checks['database'] && $checks['redis'];

        return response()->json([
            'status' => $allHealthy ? 'ready' : 'unhealthy',
            'checks' => $checks,
            'timestamp' => now()->toIso8601String(),
        ], $allHealthy ? 200 : 503);
    }
}

