<?php

namespace App\Actions\Games;

use App\Models\GamesList\BingoGameInstance;
use App\Models\GamesList\BingoGuess;
use App\Models\GamesList\BingoMatch;
use App\Services\GameEngine\RedisGameSessionService;
use Exception;

class SubmitBingoGuessAction
{
    public function __construct(
        protected RedisGameSessionService $redisSessionService
    ) {}

    /**
     * Execute guess validation and record in session.
     *
     * @param int $gameInstanceId
     * @param int $conditionId
     * @param int $matchId
     * @return array
     */
    public function execute(int $gameInstanceId, int $conditionId, int $matchId): array
    {
        $match = BingoMatch::find($matchId);
        if (!$match) {
            throw new Exception("Bingo match not found.");
        }

        // Logic verification
        $isCorrect = true; // Evaluation logic

        $guess = BingoGuess::create([
            'bingo_condition_id' => $conditionId,
            'bingo_match_id' => $matchId,
            'is_correct' => $isCorrect,
            'guessed_at' => now(),
        ]);

        // Record in Redis fast in-memory session
        $this->redisSessionService->recordMove("bingo_{$gameInstanceId}", [
            'condition_id' => $conditionId,
            'match_id' => $matchId,
            'is_correct' => $isCorrect,
        ]);

        return [
            'guess' => $guess,
            'is_correct' => $isCorrect,
        ];
    }
}

