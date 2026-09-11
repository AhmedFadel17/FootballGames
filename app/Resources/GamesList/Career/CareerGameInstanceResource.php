<?php
namespace App\Resources\GamesList\Career;

use App\Enums\Core\TeamType;
use App\Enums\GameEngine\GameStatus;
use App\Resources\Core\PlayerResource;
use App\Resources\Core\TeamResource;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Carbon;

class CareerGameInstanceResource extends JsonResource
{
    public function toArray($request): array
    {
        $allPeriods = $this->careerGame->player->teamPeriods()
            ->whereHas('team', fn($query) => $query->where('type', TeamType::CLUB))
            ->orderBy('start_date', 'asc')
            ->get();

        $isFinished = ($this->relationLoaded('gameInstance') && $this->gameInstance?->status === GameStatus::FINISHED)
            || $this->attempts_left <= 0;

        $steps = $allPeriods->map(function ($period, $index) use ($isFinished) {
            $isRevealed = $isFinished || ($index < $this->revealed_steps);

            return [
                'step_number' => $index + 1,
                'is_revealed' => $isRevealed,
                'is_loan' => $isRevealed ? $period->is_loan : null,
                'team' => $isRevealed ? new TeamResource($period->team) : null,
                'start_year' => $isRevealed && $period->start_date ? Carbon::parse($period->start_date)->format('Y') : null,
                'end_year' => $isRevealed && $period->end_date ? Carbon::parse($period->end_date)->format('Y') : null,
            ];
        });

        return [
            'id' => $this->id,
            'game_instance_id' => $this->game_instance_id,
            'total_steps' => $this->careerGame->total_steps,
            'revealed_steps' => $isFinished ? count($steps) : $this->revealed_steps,
            'attempts_left' => $this->attempts_left,
            'difficulty' => $this->careerGame->difficulty,
            'steps' => $steps,
            'player' => $isFinished ? new PlayerResource($this->careerGame->player) : null,
        ];
    }
}
