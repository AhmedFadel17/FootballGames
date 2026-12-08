<?php

namespace App\Services\Auth;

use App\Models\User;
use Illuminate\Support\Str;
use Laravel\Sanctum\PersonalAccessToken;

class TokenService
{
    public const ABILITY_ACCESS = 'access';
    public const ABILITY_REFRESH = 'refresh';

    /**
     * Issue a short-lived access token and a longer-lived refresh token for a mobile/API device.
     *
     * @return array{access_token: string, refresh_token: string, token_type: string, expires_in: int}
     */
    public function issueTokenPair(User $user, ?string $deviceId = null): array
    {
        $deviceKey = $this->normalizeDeviceKey($deviceId);
        $accessTtlMinutes = (int) config('auth.access_token_ttl_minutes', 60);
        $refreshTtlDays = (int) config('auth.refresh_token_ttl_days', 30);

        $accessToken = $user->createToken(
            name: "device:{$deviceKey}:access",
            abilities: [self::ABILITY_ACCESS],
            expiresAt: now()->addMinutes($accessTtlMinutes),
        )->plainTextToken;

        $refreshToken = $user->createToken(
            name: "device:{$deviceKey}:refresh",
            abilities: [self::ABILITY_REFRESH],
            expiresAt: now()->addDays($refreshTtlDays),
        )->plainTextToken;

        return [
            'access_token' => $accessToken,
            'refresh_token' => $refreshToken,
            'token_type' => 'Bearer',
            'expires_in' => $accessTtlMinutes * 60,
        ];
    }

    /**
     * Rotate a single-use refresh token: revoke the old device token pair and issue a fresh pair.
     *
     * @return array{access_token: string, refresh_token: string, token_type: string, expires_in: int}
     */
    public function rotateTokenPair(User $user, PersonalAccessToken $currentRefreshToken): array
    {
        $deviceKey = $this->extractDeviceKey($currentRefreshToken->name);

        if ($deviceKey !== null) {
            $user->tokens()
                ->where('name', 'like', "device:{$deviceKey}:%")
                ->delete();
        } else {
            $currentRefreshToken->delete();
        }

        return $this->issueTokenPair($user, $deviceKey);
    }

    /**
     * Revoke only the tokens belonging to the current mobile/API device.
     */
    public function revokeCurrentDevice(User $user, mixed $currentToken): void
    {
        if (!$currentToken instanceof PersonalAccessToken) {
            return;
        }

        $deviceKey = $this->extractDeviceKey($currentToken->name);

        if ($deviceKey !== null) {
            $user->tokens()
                ->where('name', 'like', "device:{$deviceKey}:%")
                ->delete();
            return;
        }

        $currentToken->delete();
    }

    /**
     * Revoke all personal access & refresh tokens for the user across all devices.
     */
    public function revokeAllTokens(User $user): void
    {
        $user->tokens()->delete();
    }

    private function normalizeDeviceKey(?string $deviceId): string
    {
        if ($deviceId !== null && trim($deviceId) !== '') {
            $sanitized = preg_replace('/[^a-zA-Z0-9_-]/', '', trim($deviceId));
            if ($sanitized !== '') {
                return Str::limit($sanitized, 32, '');
            }
        }

        return Str::lower(Str::random(12));
    }

    private function extractDeviceKey(?string $tokenName): ?string
    {
        if (!$tokenName) {
            return null;
        }

        if (preg_match('/^device:([a-zA-Z0-9_-]+):(access|refresh)$/', $tokenName, $matches)) {
            return $matches[1];
        }

        return null;
    }
}
