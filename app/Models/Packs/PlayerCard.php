<?php

namespace App\Models\Packs;

use App\Enums\Core\PlayerSubPosition;
use App\Enums\Packs\CardRarity;
use App\Models\Core\Competition;
use App\Models\Core\Player;
use App\Models\Core\Team;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphMany;

class PlayerCard extends Model
{
    protected $fillable = [
        'player_id',
        'event_id',
        'team_id',
        'position',
        'rarity',
        'rating',
        'img_src',
        'is_packable',
    ];

    protected $casts = [
        'rarity' => CardRarity::class,
        'position' => PlayerSubPosition::class,
        'rating' => 'integer',
        'is_packable' => 'boolean',
    ];

    public function player(): BelongsTo
    {
        return $this->belongsTo(Player::class);
    }

    public function team(): BelongsTo
    {
        return $this->belongsTo(Team::class);
    }

    // public function competition(): BelongsTo
    // {
    //     return $this->belongsTo(Competition::class);
    // }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    // Polymorphic link to user inventory
    public function userCards(): MorphMany
    {
        return $this->morphMany(UserCard::class, 'cardable');
    }
}