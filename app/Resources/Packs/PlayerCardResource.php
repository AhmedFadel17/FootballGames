<?php
namespace App\Resources\Packs;

use App\Resources\Core\CompetitionResource;
use App\Resources\Core\CountryResource;
use App\Resources\Core\PlayerResource;
use App\Resources\Core\TeamResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PlayerCardResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'player_id' => $this->player_id,
            'event_id' => $this->event_id,
            'rating' => (int) $this->rating,
            'rarity' => $this->rarity?->value ?? $this->rarity,
            'position' => $this->position,
            'img_src' => $this->img_src,
            'is_packable' => (bool) $this->is_packable,

            'player' => $this->whenLoaded('player', fn() => [
                'id' => $this->player->id,
                'name' => $this->player->name,
                'img_src' => $this->player->img_src,
            ]),

            // Check relationLoaded directly on the player model
            'country' => $this->when(
                $this->relationLoaded('player') && $this->player?->relationLoaded('country'),
                fn() => $this->player->country ? [
                    'id' => $this->player->country->id,
                    'name' => $this->player->country->name,
                    'code' => $this->player->country->code,
                    'img_src' => $this->player->country->img_src,
                ] : null
            ),

            'team' => $this->whenLoaded('team', fn() => $this->team ? [
                'id' => $this->team->id,
                'name' => $this->team->name,
                'img_src' => $this->team->img_src,
            ] : null),

            'competition' => $this->when(
                $this->relationLoaded('team') && $this->team?->relationLoaded('currentCompetition'),
                fn() => $this->team->currentCompetition ? [
                    'id' => $this->team->currentCompetition->id,
                    'name' => $this->team->currentCompetition->name,
                    'img_src' => $this->team->currentCompetition->img_src,
                ] : null
            ),

            'event' => new EventResource($this->whenLoaded('event')),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}