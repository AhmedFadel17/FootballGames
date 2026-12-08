<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AppVersion extends Model
{
    protected $fillable = [
        'platform',
        'min_version',
        'latest_version',
        'force_update',
        'update_url',
        'release_notes',
        'is_active',
    ];

    protected $casts = [
        'force_update' => 'boolean',
        'is_active' => 'boolean',
    ];

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    public function scopeForPlatform($query, string $platform)
    {
        return $query->where('platform', strtolower($platform));
    }

    /**
     * Compare incoming client version against current version policy.
     *
     * @param string $clientVersion
     * @return array
     */
    public function evaluateUpdateRequirement(string $clientVersion): array
    {
        $needsMinUpdate = version_compare($clientVersion, $this->min_version, '<');
        $needsLatestUpdate = version_compare($clientVersion, $this->latest_version, '<');

        $isMandatory = $this->force_update || $needsMinUpdate;
        $updateAvailable = $needsLatestUpdate;

        return [
            'platform' => $this->platform,
            'client_version' => $clientVersion,
            'latest_version' => $this->latest_version,
            'min_version' => $this->min_version,
            'update_available' => $updateAvailable,
            'update_required' => $updateAvailable && $isMandatory,
            'force_update' => $isMandatory,
            'update_url' => $this->update_url,
            'release_notes' => $this->release_notes,
        ];
    }
}

