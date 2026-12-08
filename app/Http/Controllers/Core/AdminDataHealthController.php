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
            'target_data' => 'nullable|string|in:all,standings,squad,stats,transfers',
        ]);

        $entityType = $validated['entity_type'];
        $entityId = $validated['entity_id'];
        $targetData = $validated['target_data'] ?? 'all';

        $slug = null;
        $scraperTarget = 'all';

        switch ($entityType) {
            case 'competition':
                $comp = Competition::findOrFail($entityId);
                $slug = $comp->slug ?? strtolower(str_replace(' ', '_', $comp->name));
                $scraperTarget = $targetData === 'all' ? 'standings' : $targetData;
                break;

            case 'team':
                $team = Team::findOrFail($entityId);
                $slug = $team->slug ?? strtolower(str_replace(' ', '_', $team->name));
                $scraperTarget = 'team';
                break;

            case 'player':
                $player = Player::findOrFail($entityId);
                $slug = $player->slug ?? strtolower(str_replace(' ', '_', $player->name));
                $scraperTarget = 'player';
                break;
        }

        // Dispatch scraping job with auto-sync enabled so DB gets updated directly
        $job = $this->scraperService->dispatchJob([
            'mode' => 'specific',
            'target_type' => $scraperTarget,
            'slug' => $slug,
            'auto_format' => true,
            'auto_sync' => true,
        ]);

        return response()->json([
            'message' => "Targeted update queued for {$entityType} #{$entityId} ({$slug}).",
            'job' => $job,
            'status' => 202,
        ], 202);
    }
}

