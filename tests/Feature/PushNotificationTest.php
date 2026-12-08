<?php

use App\Models\User;
use App\Models\UserDevice;
use App\Services\Notification\FcmNotificationService;
use Laravel\Sanctum\Sanctum;

beforeEach(function () {
    //
});

test('authenticated user can register an FCM device token', function () {
    $user = User::factory()->create(['role' => 'user']);
    Sanctum::actingAs($user, ['access']);

    $response = $this->postJson('/api/v1/user/devices/fcm-token', [
        'fcm_token' => 'sample_fcm_token_12345',
        'device_type' => 'android',
        'device_name' => 'Pixel 8 Pro',
        'app_version' => '1.0.0',
    ]);

    $response->assertOk()
        ->assertJsonPath('device.device_type', 'android')
        ->assertJsonPath('device.fcm_token', 'sample_fcm_token_12345');

    $this->assertDatabaseHas('user_devices', [
        'user_id' => $user->id,
        'fcm_token' => 'sample_fcm_token_12345',
        'device_type' => 'android',
        'is_active' => true,
    ]);
});

test('registering existing fcm token updates timestamp and keeps single record', function () {
    $user = User::factory()->create(['role' => 'user']);
    Sanctum::actingAs($user, ['access']);

    $device = UserDevice::create([
        'user_id' => $user->id,
        'fcm_token' => 'token_existing_test',
        'device_type' => 'ios',
        'device_name' => 'iPhone 15 Pro',
        'is_active' => false,
    ]);

    $response = $this->postJson('/api/v1/user/devices/fcm-token', [
        'fcm_token' => 'token_existing_test',
        'device_type' => 'ios',
        'device_name' => 'iPhone 16 Pro',
    ]);

    $response->assertOk();

    expect(UserDevice::where('fcm_token', 'token_existing_test')->count())->toBe(1);
    expect($device->fresh()->is_active)->toBeTrue();
    expect($device->fresh()->device_name)->toBe('iPhone 16 Pro');
});

test('user can deactivate an FCM token on logout', function () {
    $user = User::factory()->create(['role' => 'user']);
    Sanctum::actingAs($user, ['access']);

    $device = UserDevice::create([
        'user_id' => $user->id,
        'fcm_token' => 'token_to_deactivate',
        'device_type' => 'android',
        'is_active' => true,
    ]);

    $response = $this->deleteJson('/api/v1/user/devices/fcm-token', [
        'fcm_token' => 'token_to_deactivate',
    ]);

    $response->assertOk();
    expect($device->fresh()->is_active)->toBeFalse();
});

test('fcm notification service dispatches mock notification gracefully in tests', function () {
    $user = User::factory()->create(['role' => 'user']);
    UserDevice::create([
        'user_id' => $user->id,
        'fcm_token' => 'mock_device_token_abc',
        'device_type' => 'android',
        'is_active' => true,
    ]);

    $service = new FcmNotificationService();
    $result = $service->sendToUser($user, 'Game Ready!', 'Your Bingo round is ready.');

    expect($result['success'])->toBeTrue();
    expect($result['delivered_count'])->toBe(1);
});

test('admin can list registered devices and dispatch test notification', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    $user = User::factory()->create(['role' => 'user']);

    UserDevice::create([
        'user_id' => $user->id,
        'fcm_token' => 'admin_test_token_999',
        'device_type' => 'ios',
        'device_name' => 'iPad Air',
        'is_active' => true,
    ]);

    Sanctum::actingAs($admin, ['access']);

    // List devices
    $listResponse = $this->getJson('/api/v1/notifications/devices');
    $listResponse->assertOk()
        ->assertJsonStructure(['devices', 'summary'])
        ->assertJsonPath('summary.ios_count', 1);

    // Send broadcast
    $sendResponse = $this->postJson('/api/v1/notifications/send', [
        'title' => 'Broadcast Test',
        'body' => 'Testing notifications from Admin console',
        'target_type' => 'broadcast',
    ]);

    $sendResponse->assertOk()
        ->assertJsonPath('message', 'Notification dispatched successfully.');
});

