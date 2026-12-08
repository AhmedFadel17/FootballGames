<?php

namespace App\Http\Controllers;

use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Requests\Auth\UpgradeGuestRequest;
use App\Models\User;
use App\Resources\Infra\UserProgressResource;
use App\Resources\Infra\UserResource;
use App\Services\Auth\AuthService;
use App\Traits\ApiResponses;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AuthController extends Controller
{
    use ApiResponses;

    public function __construct(
        private readonly AuthService $authService,
    ) {}

    public function login(LoginRequest $request): JsonResponse
    {
        $result = $this->authService->login($request);

        return response()->json($this->formatAuthPayload($result));
    }

    public function register(RegisterRequest $request): JsonResponse
    {
        $result = $this->authService->register($request->validated(), $request);

        return response()->json($this->formatAuthPayload($result), 201);
    }

    public function guestLogin(Request $request): JsonResponse
    {
        $result = $this->authService->guestLogin($request);

        return response()->json($this->formatAuthPayload($result));
    }

    public function upgradeGuest(UpgradeGuestRequest $request): JsonResponse
    {
        $user = $this->authService->upgradeGuest($request->user(), $request->validated());

        return response()->json([
            'message' => 'Guest account upgraded successfully.',
            'user' => new UserResource($user),
        ]);
    }

    public function refresh(Request $request): JsonResponse
    {
        $result = $this->authService->refresh($request);

        return response()->json($this->formatAuthPayload($result));
    }

    public function logout(Request $request): JsonResponse
    {
        $this->authService->logout($request);

        return response()->json(['message' => 'Logged out successfully.']);
    }

    public function logoutAll(Request $request): JsonResponse
    {
        $this->authService->logoutAll($request);

        return response()->json(['message' => 'Logged out from all devices successfully.']);
    }

    public function me(Request $request): JsonResponse
    {
        return $this->successResponse(
            new UserResource($request->user()),
            'User fetched successfully'
        );
    }

    public function myProgress(Request $request): JsonResponse
    {
        $userWithNextLevel = User::query()
            ->where('users.id', $request->user()->id)
            ->leftJoin('levels', 'levels.level', '=', DB::raw('users.level + 1'))
            ->select([
                'users.*',
                'levels.required_xp as next_level_xp',
            ])
            ->first();

        return $this->successResponse(
            new UserProgressResource($userWithNextLevel),
            'User progress fetched successfully'
        );
    }

    /**
     * @param  array<string, mixed>  $result
     * @return array<string, mixed>
     */
    private function formatAuthPayload(array $result): array
    {
        $payload = [
            'message' => $result['message'],
            'user' => new UserResource($result['user']),
        ];

        if (isset($result['access_token'])) {
            $payload['access_token'] = $result['access_token'];
            $payload['refresh_token'] = $result['refresh_token'] ?? null;
            $payload['token_type'] = $result['token_type'] ?? 'Bearer';
            $payload['expires_in'] = $result['expires_in'] ?? 3600;
        }

        return $payload;
    }
}
