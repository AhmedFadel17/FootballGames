<?php

use App\Models\GameEngine\Game;
use App\Models\GameEngine\GameEntry;
use App\Models\GameEngine\GameInstance;
use App\Models\User;
use App\Services\Auth\RoomAuthorizationService;
use App\Services\Auth\TokenService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\RateLimiter;
use Laravel\Sanctum\Sanctum;

uses(RefreshDatabase::class);

beforeEach(function () {
    RateLimiter::clear('auth-guest|127.0.0.1');
});

test('mobile client can register and role escalation is ignored', function () {
    $response = $this->postJson('/api/auth/register', [
        'first_name' => 'John',
        'last_name' => 'Doe',
        'username' => 'johndoe',
        'email' => 'johndoe@example.com',
        'password' => 'password123',
        'role' => 'admin',
    ]);

    $response->assertStatus(201)
        ->assertJsonStructure([
            'message',
            'access_token',
            'refresh_token',
            'token_type',
            'expires_in',
            'user' => ['id', 'username', 'email', 'role'],
        ])
        ->assertJsonPath('user.role', 'user');

    $this->assertDatabaseHas('users', [
        'email' => 'johndoe@example.com',
        'username' => 'johndoe',
        'role' => 'user',
    ]);
});

test('mobile client can login using email or username and receives access and refresh tokens', function () {
    User::factory()->create([
        'email' => 'player@example.com',
        'username' => 'star_player',
        'password' => bcrypt('password123'),
        'role' => 'user',
    ]);

    $emailRes = $this->postJson('/api/auth/login', [
        'email' => 'player@example.com',
        'password' => 'password123',
    ]);

    $emailRes->assertOk()
        ->assertJsonStructure(['message', 'access_token', 'refresh_token', 'token_type', 'expires_in', 'user']);

    $usernameRes = $this->postJson('/api/auth/login', [
        'username' => 'star_player',
        'password' => 'password123',
    ]);

    $usernameRes->assertOk()
        ->assertJsonStructure(['message', 'access_token', 'refresh_token', 'token_type', 'expires_in', 'user']);
});

test('stateful web SPA login sets session cookie without returning PAT', function () {
    User::factory()->create([
        'email' => 'webuser@example.com',
        'username' => 'webuser',
        'password' => bcrypt('password123'),
        'role' => 'admin',
    ]);

    $response = $this->withHeaders([
        'Referer' => 'http://localhost:8000/login',
    ])->postJson('/api/auth/login', [
        'email' => 'webuser@example.com',
        'password' => 'password123',
    ]);

    $response->assertOk()
        ->assertJsonPath('user.email', 'webuser@example.com')
        ->assertJsonMissingPath('access_token')
        ->assertJsonMissingPath('refresh_token');

    $me = $this->withHeaders([
        'Referer' => 'http://localhost:8000/dashboard/admin',
    ])->getJson('/api/auth/me');

    $me->assertOk()->assertJsonPath('data.role', 'admin');
});

test('refresh token cannot access normal endpoints and rotates as single-use on /api/auth/refresh', function () {
    $user = User::factory()->create([
        'email' => 'mobile@example.com',
        'username' => 'mobileuser',
        'password' => bcrypt('password123'),
        'role' => 'user',
    ]);

    $tokens = app(TokenService::class)->issueTokenPair($user, 'iphone-1');

    // Refresh token must be rejected on normal protected endpoints (403)
    $this->withToken($tokens['refresh_token'])
        ->getJson('/api/auth/me')
        ->assertForbidden();

    auth()->forgetGuards();

    // Access token must be rejected on /api/auth/refresh (403)
    $this->withToken($tokens['access_token'])
        ->postJson('/api/auth/refresh')
        ->assertForbidden();

    auth()->forgetGuards();

    // Valid refresh token rotates and issues new pair
    $refreshRes = $this->withToken($tokens['refresh_token'])
        ->postJson('/api/auth/refresh');

    $refreshRes->assertOk()
        ->assertJsonStructure(['access_token', 'refresh_token', 'token_type', 'expires_in', 'user']);

    $newAccess = $refreshRes->json('access_token');
    expect($newAccess)->not->toBe($tokens['access_token']);

    // Clear cached Sanctum guard user between requests in the same test process
    auth()->forgetGuards();

    // Replaying the old refresh token must fail with 401
    $this->withToken($tokens['refresh_token'])
        ->postJson('/api/auth/refresh')
        ->assertUnauthorized();

    // New access token works
    auth()->forgetGuards();
    $this->withToken($newAccess)
        ->getJson('/api/auth/me')
        ->assertOk();
});

test('single-device logout preserves other devices while logout-all revokes all devices', function () {
    $user = User::factory()->create(['role' => 'user']);
    $tokenService = app(TokenService::class);

    $device1 = $tokenService->issueTokenPair($user, 'device-one');
    $device2 = $tokenService->issueTokenPair($user, 'device-two');

    // Logout device 1
    $this->withToken($device1['access_token'])
        ->postJson('/api/auth/logout')
        ->assertOk();

    auth()->forgetGuards();

    // Device 1 tokens are revoked
    $this->withToken($device1['access_token'])->getJson('/api/auth/me')->assertUnauthorized();
    auth()->forgetGuards();
    $this->withToken($device1['refresh_token'])->postJson('/api/auth/refresh')->assertUnauthorized();

    // Device 2 remains active
    auth()->forgetGuards();
    $this->withToken($device2['access_token'])->getJson('/api/auth/me')->assertOk();

    // Logout all revokes device 2 as well
    auth()->forgetGuards();
    $this->withToken($device2['access_token'])->postJson('/api/auth/logout-all')->assertOk();

    auth()->forgetGuards();
    $this->withToken($device2['access_token'])->getJson('/api/auth/me')->assertUnauthorized();
});

test('guest can login and upgrade to a registered user preserving user id', function () {
    $guestRes = $this->postJson('/api/auth/guest');

    $guestRes->assertOk()
        ->assertJsonStructure(['access_token', 'refresh_token', 'user' => ['id', 'username', 'role']])
        ->assertJsonPath('user.role', 'guest');

    $guestId = $guestRes->json('user.id');
    $guestToken = $guestRes->json('access_token');

    $upgradeRes = $this->withToken($guestToken)->postJson('/api/auth/upgrade-guest', [
        'first_name' => 'Upgraded',
        'last_name' => 'Player',
        'username' => 'upgraded_player',
        'email' => 'upgraded@example.com',
        'password' => 'secret123',
    ]);

    $upgradeRes->assertOk()
        ->assertJsonPath('user.id', $guestId)
        ->assertJsonPath('user.role', 'user')
        ->assertJsonPath('user.username', 'upgraded_player');

    // Non-guest cannot call upgrade-guest again
    auth()->forgetGuards();
    $this->withToken($guestToken)->postJson('/api/auth/upgrade-guest', [
        'first_name' => 'Again',
        'last_name' => 'User',
        'username' => 'again_user',
        'email' => 'again@example.com',
        'password' => 'secret123',
    ])->assertForbidden();
});

test('guest login endpoint is rate limited', function () {
    for ($i = 0; $i < 5; $i++) {
        $this->postJson('/api/auth/guest')->assertOk();
    }

    $this->postJson('/api/auth/guest')->assertStatus(429);
});

test('role middleware enforces 401 for unauthenticated and 403 for wrong role', function () {
    $this->getJson('/api/v1/scraper/config')->assertUnauthorized();

    $user = User::factory()->create(['role' => 'user']);
    Sanctum::actingAs($user, ['access']);

    $this->getJson('/api/v1/scraper/config')->assertForbidden();
});

test('legacy open-redirect /oauth/logout endpoint does not redirect externally', function () {
    $response = $this->get('/oauth/logout?post_logout_redirect_uri=https://evil.example.com');
    expect($response->isRedirection())->toBeFalse();
});

test('room authorization service verifies membership and voice chat guest policy', function () {
    $game = Game::create([
        'name' => 'Test Game',
        'slug' => 'test-game-' . uniqid(),
        'description' => 'Test',
        'is_active' => true,
        'max_players' => 2,
    ]);

    $instance = GameInstance::create([
        'game_id' => $game->id,
        'room_code' => 'ROOM' . rand(1000, 9999),
        'status' => \App\Enums\GameEngine\GameStatus::cases()[0],
        'start_at' => now(),
    ]);

    $member = User::factory()->create(['role' => 'user']);
    $guestMember = User::factory()->create(['role' => 'guest']);
    $outsider = User::factory()->create(['role' => 'user']);

    GameEntry::create(['user_id' => $member->id, 'game_instance_id' => $instance->id]);
    GameEntry::create(['user_id' => $guestMember->id, 'game_instance_id' => $instance->id]);

    $service = app(RoomAuthorizationService::class);

    expect($service->canJoinRoom($member, $instance->id))->toBeTrue();
    expect($service->canSendChat($member, $instance->id))->toBeTrue();
    expect($service->canJoinVoice($member, $instance->id))->toBeTrue();

    expect($service->canJoinRoom($guestMember, $instance->id))->toBeTrue();
    expect($service->canSendChat($guestMember, $instance->id))->toBeTrue();
    expect($service->canJoinVoice($guestMember, $instance->id))->toBeFalse();

    expect($service->canJoinRoom($outsider, $instance->id))->toBeFalse();
    expect($service->canSendChat($outsider, $instance->id))->toBeFalse();
    expect($service->canJoinVoice($outsider, $instance->id))->toBeFalse();
});
