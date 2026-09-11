<?php

namespace App\Services\Packs\PlayerCards;

use App\DTOs\Packs\PlayerCardDTO;
use App\DTOs\Pagination\PaginationDTO;
use App\Models\Packs\PlayerCard;
use App\Models\Packs\UserCard;
use App\Models\User;
use App\Resources\Packs\PlayerCardResource;
use App\Services\Pagination\IPaginationService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

class PlayerCardService implements IPlayerCardService
{
    public function __construct(private IPaginationService $_paginationService)
    {
    }

    public function getAll(PaginationDTO $dto): LengthAwarePaginator
    {
        $query = PlayerCard::query()->with(['player.country', 'event', 'team']);

        if (isset($dto->filters['country_id'])) {
            $query->whereHas('player', fn($q) => $q->where('country_id', $dto->filters['country_id']));
        }

        return $this->_paginationService
            ->for($query, $dto)
            ->allowFilters([
                'id',
                'player_id',
                'event_id',
                'team_id',
                'rating',
                'rarity',
                'position',
                'is_packable',
            ])
            ->allowSorts([
                'id',
                'rating',
                'rarity',
                'team_id',
                'created_at',
            ])
            ->searchable(['player.name'])
            ->paginate();
    }


    public function getUserCards(User $user): Collection
    {
        return UserCard::query()
            ->where('user_id', $user->id)
            ->where('cardable_type', PlayerCard::class)
            ->whereHas('cardable')
            ->with([
                'cardable' => fn($query) => $query->with(['player.country', 'team.currentCompetition', 'event']),
            ])
            ->orderByDesc('obtained_at')
            ->get();
    }


    public function getOptions(?string $query = null, ?int $limit = 10): Collection
    {
        $term = trim($query);
        $searchable = strlen($term) >= 2;

        return PlayerCard::query()
            ->with(['player:id,name'])
            ->select(['id', 'player_id', 'rating', 'rarity', 'img_src'])
            ->when($searchable, function ($q) use ($term) {
                $q->whereHas('player', function ($pq) use ($term) {
                    $pq->where('name', 'ILIKE', "%{$term}%");
                });
            })
            ->orderBy('rating', 'desc')
            ->limit($limit)
            ->get();
    }

    public function getById($id): PlayerCard
    {
        return PlayerCard::with(['player', 'event'])->findOrFail($id);
    }

    public function create(PlayerCardDTO $data): PlayerCard
    {
        $card = PlayerCard::create($data->toArray());
        $card->load(['player', 'event']);
        return $card;
    }

    public function update($id, PlayerCardDTO $data): PlayerCard
    {
        $card = PlayerCard::findOrFail($id);
        $card->update($data->toUpdateArray());
        $card->load(['player', 'event']);
        return $card;
    }

    public function delete($id): bool
    {
        $card = PlayerCard::findOrFail($id);
        $card->delete();
        return true;
    }
}