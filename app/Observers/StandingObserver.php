<?php

namespace App\Observers;

use App\Models\Core\Standing;
use App\Services\Cache\CacheService;

class StandingObserver
{
    public function saved(Standing $standing): void
    {
        CacheService::flushTags(['standings', "standings_{$standing->competition_season_id}"]);
    }

    public function deleted(Standing $standing): void
    {
        CacheService::flushTags(['standings', "standings_{$standing->competition_season_id}"]);
    }
}

