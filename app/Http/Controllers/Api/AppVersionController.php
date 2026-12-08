<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AppVersion;
use App\Services\Cache\CacheService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AppVersionController extends Controller
{
    /**
     * Check if client app needs updating.
     * Accessible by mobile apps, frontend, and guests without auth.
     */
    public function checkVersion(Request $request): JsonResponse
    {
        $platform = strtolower($request->query('platform', 'android'));
        $clientVersion = $request->query('version', '1.0.0');

        $cacheKey = "app_version_policy:{$platform}";

        $appVersion = CacheService::remember($cacheKey, ['app_versions'], CacheService::TTL_SHORT, function () use ($platform) {
            return AppVersion::active()->forPlatform($platform)->latest('id')->first();
        });

        if (!$appVersion) {
            return response()->json([
                'data' => [
                    'platform' => $platform,
                    'client_version' => $clientVersion,
                    'latest_version' => $clientVersion,
                    'min_version' => $clientVersion,
                    'update_available' => false,
                    'update_required' => false,
                    'force_update' => false,
                    'update_url' => '',
                    'release_notes' => null,
                ],
                'message' => 'No active version policy defined for platform.',
                'status' => 200,
            ]);
        }

        $result = $appVersion->evaluateUpdateRequirement($clientVersion);

        return response()->json([
            'data' => $result,
            'message' => $result['update_required']
                ? 'Mandatory update required.'
                : ($result['update_available'] ? 'Optional update available.' : 'Application is up to date.'),
            'status' => 200,
        ]);
    }
}

