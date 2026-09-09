<?php

namespace App\Http\Controllers\Packs;

use App\DTOs\Packs\OpenPackRequestDTO;
use App\Http\Controllers\Controller;
use App\Models\Packs\Cosmetic;
use App\Models\Packs\Pack;
use App\Models\Packs\PlayerCard;
use App\Models\Packs\Powerup;
use App\Models\Packs\UserCard;
use App\Models\Packs\UserPowerup;
use App\Models\UserSetting;
use App\Resources\Packs\CosmeticResource;
use App\Resources\Packs\PackOpeningResource;
use App\Resources\Packs\PackResource;
use App\Resources\Packs\PowerupResource;
use App\Resources\Packs\UserCardResource;
use App\Services\Packs\Cosmetics\ICosmeticService;
use App\Services\Packs\Packs\IPackService;
use App\Services\Packs\PlayerCards\IPlayerCardService;
use App\Services\Packs\Powerups\IPowerupService;
use App\Traits\ApiResponses;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UserStoreController extends Controller
{
    use ApiResponses;

    public function __construct(
        private IPackService $_packService,
        private readonly IPowerupService $_powerupService,
        private readonly ICosmeticService $_cosmeticService,
        private readonly IPlayerCardService $_playerCardService
    ) {
    }

    /**
     * Get active packs available in the store.
     */
    public function packs(): JsonResponse
    {
        $packs = $this->_packService->getActivePacks();
        return $this->successResponse(PackResource::collection($packs), 'Store packs fetched successfully');
    }

    /**
     * Get active powerups available in the store.
     */
    public function powerups(): JsonResponse
    {
        $powerups = $this->_powerupService->getAvailablePowerups();
        return $this->successResponse(PowerupResource::collection($powerups), 'Store powerups fetched successfully');
    }

    /**
     * Get active cosmetics available in the store.
     */
    public function cosmetics(): JsonResponse
    {
        $cosmetics = $this->_cosmeticService->getAvailableCosmetics();
        return $this->successResponse(CosmeticResource::collection($cosmetics), 'Store cosmetics fetched successfully');
    }

    /**
     * Open a pack for the authenticated user.
     */
    public function openPack(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'pack_id' => ['required', 'exists:packs,id'],
        ]);

        $dto = new OpenPackRequestDTO(
            userId: $request->user()->id,
            packId: (int) $validated['pack_id'],
        );

        $result = $this->_packService->openPack($dto);

        return $this->successResponse(new PackOpeningResource($result), 'Pack opened successfully');
    }

    /**
     * Get user's collected player cards.
     */
    public function myCards(Request $request): JsonResponse
    {
        $user = $request->user();

        $userCards = $this->_playerCardService->getUserCards($user);

        return $this->successResponse(UserCardResource::collection($userCards), 'User player cards fetched successfully');
    }

    /**
     * Get user's powerups inventory.
     */
    public function myPowerups(Request $request): JsonResponse
    {
        $user = $request->user();
        $powerups = $this->_powerupService->getUserPowerups($user);
        return $this->successResponse($powerups, 'User powerups fetched successfully');
    }

    /**
     * Get user's cosmetics locker.
     */
    public function myCosmetics(Request $request): JsonResponse
    {
        $user = $request->user();
        $cosmetics = $this->_cosmeticService->getUserCosmetics($user);

        $cosmetics = UserCard::query()
            ->where('user_id', $user->id)
            ->where('cardable_type', Cosmetic::class)
            ->with('cardable')
            ->get()
            ->map(function ($item) {
                return [
                    'id' => $item->id,
                    'cosmetic_id' => $item->cardable_id,
                    'quantity' => $item->quantity,
                    'cosmetic' => $item->cardable ? new CosmeticResource($item->cardable) : null,
                ];
            });

        return $this->successResponse($cosmetics, 'User cosmetics fetched successfully');
    }

    /**
     * Get user's active squad lineup.
     */
    public function getLineup(Request $request): JsonResponse
    {
        $user = $request->user();
        $setting = UserSetting::query()
            ->where('user_id', $user->id)
            ->where('key', 'squad_lineup')
            ->first();

        $lineup = $setting ? json_decode($setting->value, true) : null;

        return $this->successResponse($lineup, 'Squad lineup fetched successfully');
    }

    /**
     * Save user's active squad lineup.
     */
    public function saveLineup(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'formation' => ['required', 'string'],
            'slots' => ['required', 'array'],
        ]);

        $setting = UserSetting::updateOrCreate(
            [
                'user_id' => $request->user()->id,
                'key' => 'squad_lineup',
            ],
            [
                'value' => json_encode($validated),
            ]
        );

        return $this->successResponse(json_decode($setting->value, true), 'Squad lineup saved successfully');
    }
}
