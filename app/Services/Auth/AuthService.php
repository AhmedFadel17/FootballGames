<?php

namespace App\Services\Auth;

use App\Http\Requests\Auth\LoginRequest;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful;
use Laravel\Sanctum\PersonalAccessToken;

class AuthService
{
    public function __construct(
        private readonly TokenService $tokenService,
    ) {}

    public function isStatefulFrontend(Request $request): bool
    {
        return EnsureFrontendRequestsAreStateful::fromFrontend($request);
    }

    /**
     * Authenticate credentials and initialize either a stateful web session or mobile token pair.
     *
     * @return array<string, mixed>
     */
    public function login(LoginRequest $request): array
    {
        $user = $request->authenticateCredentials();

        return $this->establishAuthContext(
            user: $user,
            request: $request,
            remember: $request->boolean('remember'),
            message: 'Authenticated successfully.',
        );
    }

    /**
     * Register a new standard user account (always role = 'user').
     *
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    public function register(array $validated, Request $request): array
    {
        $user = User::create([
            'first_name' => trim($validated['first_name']),
            'last_name' => trim($validated['last_name']),
            'username' => strtolower(trim($validated['username'])),
            'email' => strtolower(trim($validated['email'])),
            'password' => $validated['password'], // auto-hashed by User cast
            'role' => 'user',
        ]);

        return $this->establishAuthContext(
            user: $user,
            request: $request,
            remember: false,
            message: 'Account created successfully.',
        );
    }

    /**
     * Create a temporary guest account and initialize either a web session or mobile token pair.
     *
     * @return array<string, mixed>
     */
    public function guestLogin(Request $request): array
    {
        $base = Str::lower(Str::random(8));

        $guest = User::create([
            'first_name' => 'Guest',
            'last_name' => Str::upper(Str::random(4)),
            'username' => 'guest_' . $base,
            'email' => $base . '@guest.local',
            'password' => Str::random(24),
            'role' => 'guest',
        ]);

        return $this->establishAuthContext(
            user: $guest,
            request: $request,
            remember: false,
            message: 'Guest session initialized successfully.',
        );
    }

    /**
     * Upgrade an authenticated guest account in place to a full 'user' account,
     * preserving the user ID and all game progress/inventory.
     *
     * @param  array<string, mixed>  $validated
     */
    public function upgradeGuest(User $guest, array $validated): User
    {
        $guest->forceFill([
            'first_name' => trim($validated['first_name']),
            'last_name' => trim($validated['last_name']),
            'username' => strtolower(trim($validated['username'])),
            'email' => strtolower(trim($validated['email'])),
            'password' => $validated['password'],
            'role' => 'user',
        ])->save();

        return $guest->fresh();
    }

    /**
     * Rotate a mobile refresh token and return a new access + refresh token pair.
     *
     * @return array<string, mixed>
     */
    public function refresh(Request $request): array
    {
        $user = $request->user();
        $currentToken = $user->currentAccessToken();

        if (!$currentToken instanceof PersonalAccessToken) {
            abort(401, 'Invalid refresh token.');
        }

        $tokens = $this->tokenService->rotateTokenPair($user, $currentToken);

        return array_merge([
            'message' => 'Token refreshed successfully.',
            'user' => $user,
        ], $tokens);
    }

    /**
     * Logout only the current device (web session OR current mobile token pair).
     */
    public function logout(Request $request): void
    {
        $user = $request->user();

        if ($user) {
            $this->tokenService->revokeCurrentDevice($user, $user->currentAccessToken());
        }

        if ($request->hasSession()) {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }
    }

    /**
     * Revoke all mobile/API tokens across all devices and invalidate the current web session if present.
     */
    public function logoutAll(Request $request): void
    {
        $user = $request->user();

        if ($user) {
            $this->tokenService->revokeAllTokens($user);
        }

        if ($request->hasSession()) {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }
    }

    /**
     * Establish stateful cookie session for first-party web SPA or Bearer token pair for mobile clients.
     *
     * @return array<string, mixed>
     */
    private function establishAuthContext(
        User $user,
        Request $request,
        bool $remember,
        string $message,
    ): array {
        if ($this->isStatefulFrontend($request) && $request->hasSession()) {
            Auth::guard('web')->login($user, $remember);
            $request->session()->regenerate();

            return [
                'message' => $message,
                'user' => $user,
            ];
        }

        $deviceId = $request->header('X-Device-ID') ?? $request->input('device_id');
        $tokens = $this->tokenService->issueTokenPair($user, is_string($deviceId) ? $deviceId : null);

        return array_merge([
            'message' => $message,
            'user' => $user,
        ], $tokens);
    }
}
