<?php

namespace App\Enums\GameEngine;

enum GameStatus: int
{
    case PENDING = 0;
    case ACTIVE = 1;
    case FINISHED = 2;
    case CANCELLED = 3;

    public function toString(): string
    {
        return match ($this) {
            self::PENDING => 'Pending',
            self::ACTIVE => 'Active',
            self::FINISHED => 'Finished',
            self::CANCELLED => 'Cancelled',
        };
    }
}
