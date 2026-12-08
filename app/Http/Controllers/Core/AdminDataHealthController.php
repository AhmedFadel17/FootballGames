<?php

namespace App\Http\Controllers\Core;

use App\Http\Controllers\Controller;
use App\Models\Core\Competition;
use App\Models\Core\Player;
use App\Models\Core\Team;
use App\Services\DataHealth\DataHealthService;
use App\Services\Scraper\ScraperExecutionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class AdminDataHealthController extends Controller
{
    public function __construct(
        protected DataHealthService $dataHealthService,
        protected ScraperExecutionService $scraperService
    ) {}

    /**
     * Get global metrics and overall data completeness score.
     */
    public function summary(): JsonResponse
    {
        $summary = $this->dataHealthService->getGlobalSummary();

        return response()->json([
            'data' => $summary,
            'message' => 'Data health summary retrieved successfully.',
            'status' => 200,
        ]);
    }

    /**
     * Get competition-by-competition coverage breakdown.
     */
    public function competitions(): JsonResponse
    {
        $breakdown = $this->dataHealthService->getCompetitionsBreakdown();

        return response()->json([
            'data' => $breakdown,
            'message' => 'Competitions health breakdown retrieved successfully.',
            'status' => 200,
        ]);
    }

    /**
     * Trigger a granular, targeted scrape and auto-sync for a specific entity.
     */
    public function triggerTargetedUpdate(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'entity_type' => 'required|in:competition,team,player',
            'entity_id' => 'required|integer',
            'target_data' => 'nullable|string|in:all,standings,squad,stats,transfers,metadata,honours',
            'season_year' => 'nullable|integer|min:1950|max:2035',
            'start_year' => 'nullable|integer|min:1950|max:2035',
            'end_year' => 'nullable|integer|min:1950|max:2035|gte:start_year',
            'auto_sync' => 'nullable|boolean',
        ]);

        $entityType = $validated['entity_type'];
        $entityId = $validated['entity_id'];
        $targetData = $validated['target_data'] ?? 'all';
        $defaultYear = (int) ($validated['season_year'] ?? date('Y'));
        $startYear = (int) ($validated['start_year'] ?? $defaultYear);
        $endYear = (int) ($validated['end_year'] ?? $startYear);
        $autoSync = array_key_exists('auto_sync', $validated) ? (bool) $validated['auto_sync'] : true;

        $dispatchParams = [
            'start_year' => $startYear,
            'end_year' => $endYear,
            'auto_format' => true,
            'auto_sync' => $autoSync,
        ];

        $identifierLabel = '';

        switch ($entityType) {
            case 'competition':
                $comp = Competition::findOrFail($entityId);
                $compSlug = $comp->slug ?? strtolower(str_replace(' ', '_', $comp->name));
                $identifierLabel = $compSlug;

                if ($targetData === 'all') {
                    $dispatchParams['mode'] = 'bulk';
                    $dispatchParams['target_type'] = 'all';
                    $dispatchParams['competition'] = $compSlug;
                } elseif ($targetData === 'standings') {
                    $isMultiYear = $startYear < $endYear;
                    $dispatchParams['mode'] = $isMultiYear ? 'bulk' : 'specific';
                    $dispatchParams['target_type'] = 'standings';
                    $dispatchParams['competition'] = $compSlug;
                    if (!$isMultiYear) {
                        $dispatchParams['slug'] = $compSlug;
                    }
                } elseif ($targetData === 'metadata') {
                    $dispatchParams['mode'] = 'specific';
                    $dispatchParams['target_type'] = 'competition';
                    $dispatchParams['competition'] = $compSlug;
                    $dispatchParams['slug'] = $compSlug;
                } elseif ($targetData === 'squad') {
                    $dispatchParams['mode'] = 'bulk';
                    $dispatchParams['target_type'] = 'team';
                    $dispatchParams['competition'] = $compSlug;
                } else {
                    throw ValidationException::withMessages([
                        'target_data' => ["Target data '{$targetData}' is not supported for entity_type 'competition'."],
                    ]);
                }
                break;

            case 'team':
                $team = Team::findOrFail($entityId);
                $teamSlug = $team->slug ?? strtolower(str_replace(' ', '-', $team->name));
                $identifierLabel = $teamSlug;

                if ($targetData === 'honours') {
                    $dispatchParams['mode'] = 'specific';
                    $dispatchParams['target_type'] = 'team_honours';
                    $dispatchParams['slug'] = $teamSlug;
                } elseif (in_array($targetData, ['all', 'squad'], true)) {
                    $dispatchParams['mode'] = 'specific';
                    $dispatchParams['target_type'] = 'team';
                    $dispatchParams['slug'] = $teamSlug;
                    if ($team->current_competition_id) {
                        $comp = Competition::find($team->current_competition_id);
                        if ($comp && $comp->slug) {
                            $dispatchParams['competition'] = $comp->slug;
                        }
                    }
                } else {
                    throw ValidationException::withMessages([
                        'target_data' => ["Target data '{$targetData}' is not supported for entity_type 'team'."],
                    ]);
                }
                break;

            case 'player':
                $player = Player::findOrFail($entityId);
                $playerSlug = $player->slug ?? strtolower(str_replace(' ', '-', $player->name));
                $identifierLabel = $playerSlug;

                if ($targetData === 'transfers') {
                    $dispatchParams['mode'] = 'specific';
                    $dispatchParams['target_type'] = 'transfers';
                    $dispatchParams['slug'] = $playerSlug;
                } elseif (in_array($targetData, ['all', 'stats'], true)) {
                    $dispatchParams['mode'] = 'specific';
                    $dispatchParams['target_type'] = 'player';
                    $dispatchParams['slug'] = $playerSlug;
                } else {
                    throw ValidationException::withMessages([
                        'target_data' => ["Target data '{$targetData}' is not supported for entity_type 'player'."],
                    ]);
                }
                break;
        }

        $job = $this->scraperService->dispatchJob($dispatchParams);

        return response()->json([
            'message' => "Targeted update queued for {$entityType} #{$entityId} ({$identifierLabel}).",
            'job' => $job,
            'status' => 202,
        ], 202);
    }
}
