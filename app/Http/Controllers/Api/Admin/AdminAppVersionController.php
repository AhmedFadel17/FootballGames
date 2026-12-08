<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AppVersion;
use App\Services\Cache\CacheService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminAppVersionController extends Controller
{
    public function index(): JsonResponse
    {
        $versions = AppVersion::orderBy('platform')->orderByDesc('id')->get();

        return response()->json([
            'data' => $versions,
            'message' => 'App versions retrieved successfully.',
            'status' => 200,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'platform' => 'required|string|in:android,ios,web',
            'min_version' => 'required|string|max:30',
            'latest_version' => 'required|string|max:30',
            'force_update' => 'boolean',
            'update_url' => 'required|url|max:1000',
            'release_notes' => 'nullable|string',
            'is_active' => 'boolean',
        ]);

        if (!empty($validated['is_active'])) {
            // Deactivate older active policies for the same platform
            AppVersion::where('platform', $validated['platform'])->update(['is_active' => false]);
        }

        $appVersion = AppVersion::create($validated);

        CacheService::flushTags(['app_versions']);

        return response()->json([
            'data' => $appVersion,
            'message' => 'App version policy created successfully.',
            'status' => 201,
        ]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $appVersion = AppVersion::findOrFail($id);

        $validated = $request->validate([
            'min_version' => 'sometimes|required|string|max:30',
            'latest_version' => 'sometimes|required|string|max:30',
            'force_update' => 'sometimes|boolean',
            'update_url' => 'sometimes|required|url|max:1000',
            'release_notes' => 'nullable|string',
            'is_active' => 'sometimes|boolean',
        ]);

        if (isset($validated['is_active']) && $validated['is_active']) {
            AppVersion::where('platform', $appVersion->platform)
                ->where('id', '!=', $id)
                ->update(['is_active' => false]);
        }

        $appVersion->update($validated);

        CacheService::flushTags(['app_versions']);

        return response()->json([
            'data' => $appVersion,
            'message' => 'App version policy updated successfully.',
            'status' => 200,
        ]);
    }

    public function destroy(int $id): JsonResponse
    {
        $appVersion = AppVersion::findOrFail($id);
        $appVersion->delete();

        CacheService::flushTags(['app_versions']);

        return response()->json([
            'data' => null,
            'message' => 'App version policy deleted successfully.',
            'status' => 200,
        ]);
    }
}

