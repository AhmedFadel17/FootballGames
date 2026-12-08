<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\UserDevice;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserDeviceController extends Controller
{
    /**
     * Register or update a user device with its FCM push token.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'fcm_token' => 'required|string|max:512',
            'device_type' => 'nullable|string|in:android,ios,web',
            'device_name' => 'nullable|string|max:128',
            'app_version' => 'nullable|string|max:32',
        ]);

        $user = $request->user();

        $device = UserDevice::updateOrCreate(
            ['fcm_token' => $validated['fcm_token']],
            [
                'user_id' => $user->id,
                'device_type' => $validated['device_type'] ?? 'android',
                'device_name' => $validated['device_name'] ?? null,
                'app_version' => $validated['app_version'] ?? null,
                'is_active' => true,
                'last_used_at' => now(),
            ]
        );

        return response()->json([
            'message' => 'Device FCM token registered successfully.',
            'device' => $device,
        ], 200);
    }

    /**
     * Unregister / deactivate an FCM token on logout.
     */
    public function destroy(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'fcm_token' => 'required|string|max:512',
        ]);

        $device = UserDevice::where('fcm_token', $validated['fcm_token'])
            ->where('user_id', $request->user()->id)
            ->first();

        if ($device) {
            $device->update(['is_active' => false]);
        }

        return response()->json([
            'message' => 'Device FCM token deactivated successfully.',
        ], 200);
    }
}

