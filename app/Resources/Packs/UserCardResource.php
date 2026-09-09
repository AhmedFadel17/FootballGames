<?php
namespace App\Resources\Packs;

use App\Models\Packs\PlayerCard;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class UserCardResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'user_card_id' => $this->id,
            'quantity' => $this->quantity,
            'obtained_at' => $this->obtained_at?->toIso8601String(),
            'card' => $this->when(
                $this->cardable_type === PlayerCard::class && $this->relationLoaded('cardable'),
                fn() => new PlayerCardResource($this->cardable)
            ),
        ];
    }
}