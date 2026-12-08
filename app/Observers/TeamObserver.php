<?php

namespace App\Observers;

use App\Models\Core\Team;
use App\Services\Cache\CacheService;

class TeamObserver
{
    public function saved(Team $team): void
    {
        CacheService::flushTags(['teams', "team_{$team->id}"]);
    }

    public function deleted(Team $team): void
    {
        CacheService::flushTags(['teams', "team_{$team->id}"]);
    }
}

