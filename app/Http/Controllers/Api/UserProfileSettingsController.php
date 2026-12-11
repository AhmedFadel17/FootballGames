<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\UserSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class UserProfileSettingsController extends Controller
{
    private const DEFAULT_SETTINGS = [
        'theme' => 'dark',
        'locale' => 'en',
        'push_enabled' => true,
        'daily_reminders' => true,
        'match_invites' => true,
        'sound_effects' => true,
        'haptics' => true,
    ];

    public function updateProfile(Request $request): JsonResponse
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['sometimes', 'string', 'min:2', 'max:100'],
            'username' => [
                'sometimes',
                'string',
                'min:3',
                'max:50',
                Rule::unique('users', 'username')->ignore($user->id),
            ],
        ]);

        $user->fill($validated);
        $user->save();

        return response()->json([
            'message' => 'Profile updated successfully.',
            'data' => [
                'id' => $user->id,
                'name' => $user->name,
                'username' => $user->username,
                'email' => $user->email,
                'role' => $user->role,
            ],
        ]);
    }

    public function getSettings(Request $request): JsonResponse
    {
        $rows = UserSetting::query()
            ->where('user_id', $request->user()->id)
            ->pluck('value', 'key')
            ->toArray();

        $settings = self::DEFAULT_SETTINGS;
        foreach ($rows as $key => $value) {
            if (array_key_exists($key, $settings)) {
                $settings[$key] = is_bool($settings[$key])
                    ? filter_var($value, FILTER_VALIDATE_BOOLEAN)
                    : $value;
            }
        }

        return response()->json(['data' => $settings]);
    }

    public function updateSettings(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'theme' => ['sometimes', 'in:dark,light,system'],
            'locale' => ['sometimes', 'in:en,ar'],
            'push_enabled' => ['sometimes', 'boolean'],
            'daily_reminders' => ['sometimes', 'boolean'],
            'match_invites' => ['sometimes', 'boolean'],
            'sound_effects' => ['sometimes', 'boolean'],
            'haptics' => ['sometimes', 'boolean'],
        ]);

        $userId = $request->user()->id;
        foreach ($validated as $key => $value) {
            UserSetting::updateOrCreate(
                ['user_id' => $userId, 'key' => $key],
                ['value' => is_bool($value) ? ($value ? 'true' : 'false') : (string) $value]
            );
        }

        return $this->getSettings($request);
    }
}
