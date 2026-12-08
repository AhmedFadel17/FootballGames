<?php

namespace App\Observers;

use App\Models\Core\Competition;
use App\Services\Cache\CacheService;

class CompetitionObserver
{
    public function saved(Competition $competition): void
    {
        CacheService::flushTags(['competitions', "competition_{$competition->id}"]);
    }

    public function deleted(Competition $competition): void
    {
        CacheService::flushTags(['competitions', "competition_{$competition->id}"]);
    }
}

