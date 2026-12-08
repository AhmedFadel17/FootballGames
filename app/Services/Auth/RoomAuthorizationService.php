<?php

namespace App\Services\Auth;

use App\Models\GameEngine\GameEntry;
use App\Models\User;

class RoomAuthorizationService
{
    /**
     * Verify the user is an active participant in the given game room.
     */
    public function canJoinRoom(User $user, int $roomId): bool
    {
        return GameEntry::query()
            ->where('game_instance_id', $roomId)
            ->where('user_id', $user->id)
            ->exists();
    }

    /**
     * Verify the user is allowed to send in-game text chat messages in the given room.
     */
    public function canSendChat(User $user, int $roomId): bool
    {
        return $this->canJoinRoom($user, $roomId);
    }

    /**
     * Verify the user is allowed to join in-game voice chat in the given room.
     * Guests are blocked by default unless explicitly enabled via config.
     */
    public function canJoinVoice(User $user, int $roomId): bool
    {
        if (!$this->canJoinRoom($user, $roomId)) {
            return false;
        }

        if ($user->role === 'guest' && !config('auth.allow_guest_voice_chat', false)) {
            return false;
        }

        return true;
    }

    /**
     * Build the standardized presence channel payload for an authorized room participant.
     *
     * @return array{id: int, username: string, avatar: ?string, role: string}
     */
    public function presencePayload(User $user): array
    {
        return [
            'id' => $user->id,
            'username' => $user->username,
            'avatar' => $user->avatar,
            'role' => $user->role,
        ];
    }
}
