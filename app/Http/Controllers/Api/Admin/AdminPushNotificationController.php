<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\UserDevice;
use App\Services\Notification\FcmNotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminPushNotificationController extends Controller
{
    /**
     * List all registered devices with user information.
     */
    public function index(Request $request): JsonResponse
    {
        $query = UserDevice::with('user:id,first_name,last_name,email,username');

        if ($request->filled('device_type')) {
            $query->where('device_type', $request->query('device_type'));
        }

        if ($request->has('is_active')) {
            $query->where('is_active', filter_var($request->query('is_active'), FILTER_VALIDATE_BOOLEAN));
        }

        if ($request->filled('search')) {
            $search = $request->query('search');
            $query->where(function ($q) use ($search) {
                $q->where('device_name', 'like', "%{$search}%")
                  ->orWhere('fcm_token', 'like', "%{$search}%")
                  ->orWhereHas('user', function ($uq) use ($search) {
                      $uq->where('first_name', 'like', "%{$search}%")
                         ->orWhere('last_name', 'like', "%{$search}%")
                         ->orWhere('username', 'like', "%{$search}%")
                         ->orWhere('email', 'like', "%{$search}%");
                  });
            });
        }

        $devices = $query->latest('last_used_at')->paginate(20);

        return response()->json([
            'devices' => $devices,
            'summary' => [
                'total_devices' => UserDevice::count(),
                'active_devices' => UserDevice::where('is_active', true)->count(),
                'android_count' => UserDevice::where('device_type', 'android')->where('is_active', true)->count(),
                'ios_count' => UserDevice::where('device_type', 'ios')->where('is_active', true)->count(),
                'web_count' => UserDevice::where('device_type', 'web')->where('is_active', true)->count(),
            ],
        ]);
    }

    /**
     * Dispatch a test or manual push notification.
     */
    public function sendTest(Request $request, FcmNotificationService $fcmService): JsonResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:120',
            'body' => 'required|string|max:255',
            'target_type' => 'required|string|in:broadcast,user,topic',
            'user_id' => 'required_if:target_type,user|nullable|exists:users,id',
            'topic' => 'required_if:target_type,topic|nullable|string|max:64',
            'custom_data' => 'nullable|array',
        ]);

        $title = $validated['title'];
        $body = $validated['body'];
        $data = $validated['custom_data'] ?? ['source' => 'admin_console'];

        switch ($validated['target_type']) {
            case 'broadcast':
                $result = $fcmService->sendBroadcast($title, $body, $data);
                break;

            case 'user':
                $user = User::findOrFail($validated['user_id']);
                $result = $fcmService->sendToUser($user, $title, $body, $data);
                break;

            case 'topic':
                $result = $fcmService->sendToTopic($validated['topic'], $title, $body, $data);
                break;

            default:
                return response()->json(['error' => 'Invalid target type'], 422);
        }

        return response()->json([
            'message' => 'Notification dispatched successfully.',
            'result' => $result,
        ]);
    }
}
