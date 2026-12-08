<?php

namespace App\Services\GameEngine;

use App\Models\Game\GameInstance;
use App\Models\Game\GameResult;
use App\Services\Cache\CacheService;
use Illuminate\Support\Facades\Redis;

class RedisGameSessionService
{
    /**
     * Session expiry: 2 hours of inactivity.
     */
    public const SESSION_TTL_SECONDS = 7200;

    /**
     * Store initial game state in Redis.
     */
    public function initializeSession(string $roomCode, array $initialData): void
    {
        $key = $this->sessionKey($roomCode);
        Redis::hset($key, 'created_at', now()->toIso8601String());
        Redis::hset($key, 'state', json_encode($initialData));
        Redis::hset($key, 'moves_count', 0);
        Redis::expire($key, self::SESSION_TTL_SECONDS);
    }

    /**
     * Fast in-memory move recording without SQL write.
     */
    public function recordMove(string $roomCode, array $moveData): array
    {
        $key = $this->sessionKey($roomCode);

        $currentStateRaw = Redis::hget($key, 'state');
        $state = $currentStateRaw ? json_decode($currentStateRaw, true) : [];

        $state['history'][] = array_merge($moveData, [
            'timestamp' => microtime(true),
        ]);

        Redis::hset($key, 'state', json_encode($state));
        Redis::hincrby($key, 'moves_count', 1);
        Redis::expire($key, self::SESSION_TTL_SECONDS);

        return $state;
    }

    /**
     * Retrieve active session state.
     */
    public function getSessionState(string $roomCode): ?array
    {
        $raw = Redis::hget($this->sessionKey($roomCode), 'state');
        return $raw ? json_decode($raw, true) : null;
    }

    /**
     * Flush in-memory state and write aggregate record to PostgreSQL.
     */
    public function settleAndPersist(int $gameEntryId, string $roomCode, int $score, bool $isWinner, int $earnedXp, int $earnedCoins): GameResult
    {
        $key = $this->sessionKey($roomCode);
        $movesCount = (int) (Redis::hget($key, 'moves_count') ?? 0);

        // Write-Behind: Persist to DB once session finishes
        $result = GameResult::create([
            'game_entry_id' => $gameEntryId,
            'score' => $score,
            'is_winner' => $isWinner,
            'rank' => 1,
            'status' => 'won',
            'duration_seconds' => $movesCount * 5, // estimated calculation
            'earned_xp' => $earnedXp,
            'earned_coins' => $earnedCoins,
            'earned_points' => $score * 10,
        ]);

        // Clean up Redis session key
        Redis::del($key);

        return $result;
    }

    protected function sessionKey(string $roomCode): string
    {
        return "game:session:{$roomCode}";
    }
}

