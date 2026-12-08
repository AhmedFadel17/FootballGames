<?php

namespace App\Services\Notification;

use App\Models\User;
use App\Models\UserDevice;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class FcmNotificationService
{
    protected ?string $projectId;
    protected ?string $credentialsPath;

    public function __construct()
    {
        $this->projectId = config('services.firebase.project_id', env('FIREBASE_PROJECT_ID'));
        $this->credentialsPath = config('services.firebase.credentials', env('FIREBASE_CREDENTIALS'));
    }

    /**
     * Send push notification to a specific user across all active registered devices.
     */
    public function sendToUser(User $user, string $title, string $body, array $data = []): array
    {
        $devices = $user->devices()->where('is_active', true)->get();

        if ($devices->isEmpty()) {
            return [
                'success' => false,
                'message' => 'No active devices registered for user.',
                'delivered_count' => 0,
            ];
        }

        $results = [];
        foreach ($devices as $device) {
            $results[] = $this->sendToToken($device->fcm_token, $title, $body, $data, $device);
        }

        return [
            'success' => true,
            'delivered_count' => count(array_filter($results, fn($r) => $r['success'] ?? false)),
            'results' => $results,
        ];
    }

    /**
     * Send push notification to a specific FCM token.
     */
    public function sendToToken(string $token, string $title, string $body, array $data = [], ?UserDevice $device = null): array
    {
        if (empty($this->projectId) || app()->environment('testing')) {
            // Graceful Mock for tests & local dev environments
            Log::info('[FCM Mock] Push notification dispatched', [
                'token' => Str::limit($token, 16),
                'title' => $title,
                'body' => $body,
                'data' => $data,
            ]);

            return [
                'success' => true,
                'mock' => true,
                'message_id' => 'projects/footballgames-mock/messages/' . Str::uuid(),
                'title' => $title,
                'body' => $body,
            ];
        }

        try {
            $accessToken = $this->getAccessToken();
            if (!$accessToken) {
                return [
                    'success' => false,
                    'error' => 'Unable to acquire Google OAuth2 token for Firebase.',
                ];
            }

            $url = "https://fcm.googleapis.com/v1/projects/{$this->projectId}/messages:send";

            // Standard HTTP v1 payload format
            $payload = [
                'message' => [
                    'token' => $token,
                    'notification' => [
                        'title' => $title,
                        'body' => $body,
                    ],
                    'data' => array_map('strval', $data),
                    'android' => [
                        'priority' => 'HIGH',
                        'notification' => [
                            'sound' => 'default',
                            'click_action' => 'FLUTTER_NOTIFICATION_CLICK',
                        ],
                    ],
                    'apns' => [
                        'payload' => [
                            'aps' => [
                                'sound' => 'default',
                                'badge' => 1,
                            ],
                        ],
                    ],
                ],
            ];

            $response = Http::withToken($accessToken)
                ->timeout(10)
                ->post($url, $payload);

            if ($response->successful()) {
                if ($device) {
                    $device->update(['last_used_at' => now()]);
                }

                return [
                    'success' => true,
                    'mock' => false,
                    'message_id' => $response->json('name'),
                ];
            }

            // If token expired or unregistered, deactivate device
            $errorCode = $response->json('error.details.0.errorCode') ?? $response->json('error.status');
            if (in_array($errorCode, ['UNREGISTERED', 'INVALID_ARGUMENT']) && $device) {
                $device->update(['is_active' => false]);
            }

            Log::warning('[FCM] Send error', [
                'status' => $response->status(),
                'response' => $response->json(),
            ]);

            return [
                'success' => false,
                'status' => $response->status(),
                'error' => $response->json('error.message', 'Unknown FCM error'),
            ];
        } catch (\Throwable $e) {
            Log::error('[FCM] Exception sending push notification', [
                'error' => $e->getMessage(),
            ]);

            return [
                'success' => false,
                'error' => $e->getMessage(),
            ];
        }
    }

    /**
     * Send push notification to a Firebase Topic (e.g. 'all', 'game_alerts').
     */
    public function sendToTopic(string $topic, string $title, string $body, array $data = []): array
    {
        if (empty($this->projectId) || app()->environment('testing')) {
            Log::info("[FCM Mock] Push to topic '{$topic}' dispatched", [
                'title' => $title,
                'body' => $body,
                'data' => $data,
            ]);

            return [
                'success' => true,
                'mock' => true,
                'topic' => $topic,
                'message_id' => 'projects/footballgames-mock/messages/' . Str::uuid(),
            ];
        }

        try {
            $accessToken = $this->getAccessToken();
            $url = "https://fcm.googleapis.com/v1/projects/{$this->projectId}/messages:send";

            $payload = [
                'message' => [
                    'topic' => $topic,
                    'notification' => [
                        'title' => $title,
                        'body' => $body,
                    ],
                    'data' => array_map('strval', $data),
                ],
            ];

            $response = Http::withToken($accessToken)->post($url, $payload);

            return [
                'success' => $response->successful(),
                'status' => $response->status(),
                'message_id' => $response->json('name'),
            ];
        } catch (\Throwable $e) {
            return ['success' => false, 'error' => $e->getMessage()];
        }
    }

    /**
     * Send notification to all active devices in the database.
     */
    public function sendBroadcast(string $title, string $body, array $data = []): array
    {
        $devices = UserDevice::where('is_active', true)->get();
        $successCount = 0;

        foreach ($devices as $device) {
            $res = $this->sendToToken($device->fcm_token, $title, $body, $data, $device);
            if ($res['success'] ?? false) {
                $successCount++;
            }
        }

        return [
            'success' => true,
            'total_devices' => $devices->count(),
            'delivered_count' => $successCount,
        ];
    }

    /**
     * Acquire Google OAuth2 token using service account credentials.
     */
    protected function getAccessToken(): ?string
    {
        if (empty($this->credentialsPath) || !file_exists($this->credentialsPath)) {
            return null;
        }

        $credentials = json_decode(file_get_contents($this->credentialsPath), true);
        if (!$credentials || !isset($credentials['private_key'], $credentials['client_email'])) {
            return null;
        }

        $now = time();
        $header = base64_encode(json_encode(['alg' => 'RS256', 'typ' => 'JWT']));
        $claimSet = base64_encode(json_encode([
            'iss' => $credentials['client_email'],
            'scope' => 'https://www.googleapis.com/auth/firebase.messaging',
            'aud' => 'https://oauth2.googleapis.com/token',
            'exp' => $now + 3600,
            'iat' => $now,
        ]));

        $signatureInput = $header . '.' . $claimSet;
        $signature = '';
        openssl_sign($signatureInput, $signature, $credentials['private_key'], 'SHA256');
        $jwt = $signatureInput . '.' . base64_encode($signature);

        $response = Http::asForm()->post('https://oauth2.googleapis.com/token', [
            'grant_type' => 'urn:ietf:params:oauth:grant-type:jwt-bearer',
            'assertion' => $jwt,
        ]);

        return $response->json('access_token');
    }
}

