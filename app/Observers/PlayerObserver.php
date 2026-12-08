<?php

namespace App\Observers;

use App\Models\Core\Player;
use App\Services\Cache\CacheService;

class PlayerObserver
{
    public function saved(Player $player): void
    {
        CacheService::flushTags(['players', "player_{$player->id}"]);
    }

    public function deleted(Player $player): void
    {
        CacheService::flushTags(['players', "player_{$player->id}"]);
    }
}

