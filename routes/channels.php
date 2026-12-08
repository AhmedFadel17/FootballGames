<?php

use App\Services\Auth\RoomAuthorizationService;
use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

Broadcast::channel('room.{id}', function ($user, $id) {
    $roomAuth = app(RoomAuthorizationService::class);

    if (!$roomAuth->canJoinRoom($user, (int) $id)) {
        return false;
    }

    return $roomAuth->presencePayload($user);
});
