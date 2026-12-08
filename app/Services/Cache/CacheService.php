<?php

namespace App\Services\Cache;

use Closure;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class CacheService
{
    /**
     * Default cache TTL in seconds (1 hour).
     */
    public const TTL_SHORT = 300;       // 5 mins
    public const TTL_MEDIUM = 3600;     // 1 hour
    public const TTL_LONG = 86400;      // 24 hours
    public const TTL_WEEK = 604800;     // 7 days

    /**
     * Cache remember with tagging support and stampede lock protection.
     *
     * @param string $key
     * @param array|string $tags
     * @param int $ttlSeconds
     * @param Closure $callback
     * @return mixed
     */
    public static function remember(string $key, array|string $tags, int $ttlSeconds, Closure $callback): mixed
    {
        $tagsArray = is_array($tags) ? $tags : [$tags];

        // Check if Redis / Memcached cache tag driver is supported
        $supportsTags = Cache::supportsTags();

        $cacheStore = $supportsTags ? Cache::tags($tagsArray) : Cache::store();

        if ($cacheStore->has($key)) {
            return $cacheStore->get($key);
        }

        // Use atomic lock to avoid cache stampede (multiple concurrent requests hitting DB)
        $lockKey = "lock:{$key}";
        $lock = Cache::lock($lockKey, 10);

        try {
            return $lock->block(5, function () use ($cacheStore, $key, $ttlSeconds, $callback) {
                // Double check if another worker populated it while waiting for lock
                if ($cacheStore->has($key)) {
                    return $cacheStore->get($key);
                }

                $value = $callback();
                $cacheStore->put($key, $value, $ttlSeconds);

                return $value;
            });
        } catch (\Throwable $e) {
            Log::warning("Cache lock acquisition fallback for key [{$key}]: " . $e->getMessage());
            return $callback();
        }
    }

    /**
     * Flush cache by tags.
     *
     * @param array|string $tags
     * @return bool
     */
    public static function flushTags(array|string $tags): bool
    {
        $tagsArray = is_array($tags) ? $tags : [$tags];

        if (Cache::supportsTags()) {
            Cache::tags($tagsArray)->flush();
            return true;
        }

        return false;
    }

    /**
     * Invalidate specific key.
     */
    public static function forget(string $key): bool
    {
        return Cache::forget($key);
    }
}

