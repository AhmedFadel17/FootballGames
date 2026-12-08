<?php

namespace App\Services\DataHealth;

use App\Models\Core\Competition;
use App\Models\Core\CompetitionSeason;
use App\Models\Core\Player;
use App\Models\Core\Standing;
use App\Models\Core\Team;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class DataHealthService
{
    /**
     * Compute global football data health counters and percentages.
     */
    public function getGlobalSummary(): array
    {
        $totalCompetitions = Competition::count();
        $totalTeams = Team::count();
        $totalPlayers = Player::count();
        $totalStandings = Standing::count();

        // Freshness thresholds
        $sevenDaysAgo = Carbon::now()->subDays(7);
        $thirtyDaysAgo = Carbon::now()->subDays(30);

        // Competitions with standings in the current season
        $competitionsWithCurrentStandings = Competition::whereHas('competitionSeasons', function ($q) {
            $q->whereHas('standings');
        })->count();

        // Teams with populated squad players
        $teamsWithSquads = Team::whereHas('currentSquad')->count();

        // Players with complete bio details
        $playersWithCompleteBio = Player::whereNotNull('date_of_birth')
            ->whereNotNull('position')
            ->whereNotNull('country_id')
            ->count();

        // Stale or missing metrics
        $staleTeamsCount = Team::where(function ($q) use ($thirtyDaysAgo) {
            $q->where('updated_at', '<', $thirtyDaysAgo)
              ->orWhereNull('updated_at');
        })->count();

        $stalePlayersCount = Player::where(function ($q) use ($thirtyDaysAgo) {
            $q->where('updated_at', '<', $thirtyDaysAgo)
              ->orWhereNull('updated_at');
        })->count();

        // Calculate overall system health score (0 - 100%)
        $compRatio = $totalCompetitions > 0 ? ($competitionsWithCurrentStandings / $totalCompetitions) : 1;
        $teamRatio = $totalTeams > 0 ? ($teamsWithSquads / $totalTeams) : 1;
        $playerRatio = $totalPlayers > 0 ? ($playersWithCompleteBio / $totalPlayers) : 1;
        $overallScore = round((($compRatio * 0.35) + ($teamRatio * 0.35) + ($playerRatio * 0.30)) * 100, 1);

        return [
            'overall_health_score' => $overallScore,
            'competitions' => [
                'total' => $totalCompetitions,
                'with_standings' => $competitionsWithCurrentStandings,
                'coverage_percent' => $totalCompetitions > 0 ? round(($competitionsWithCurrentStandings / $totalCompetitions) * 100, 1) : 0,
            ],
            'teams' => [
                'total' => $totalTeams,
                'with_squads' => $teamsWithSquads,
                'stale_count' => $staleTeamsCount,
                'coverage_percent' => $totalTeams > 0 ? round(($teamsWithSquads / $totalTeams) * 100, 1) : 0,
            ],
            'players' => [
                'total' => $totalPlayers,
                'complete_bio' => $playersWithCompleteBio,
                'stale_count' => $stalePlayersCount,
                'coverage_percent' => $totalPlayers > 0 ? round(($playersWithCompleteBio / $totalPlayers) * 100, 1) : 0,
            ],
            'standings_total' => $totalStandings,
            'timestamp' => Carbon::now()->toIso8601String(),
        ];
    }

    /**
     * Get league-by-league detailed coverage breakdown with freshness status.
     */
    public function getCompetitionsBreakdown(): array
    {
        $sevenDaysAgo = Carbon::now()->subDays(7);
        $thirtyDaysAgo = Carbon::now()->subDays(30);

        $competitions = Competition::with(['country', 'competitionSeasons' => function ($q) {
            $q->latest('id')->withCount('standings');
        }])->get();

        return $competitions->map(function ($comp) use ($sevenDaysAgo, $thirtyDaysAgo) {
            $latestSeason = $comp->competitionSeasons->first();
            $standingsCount = $latestSeason?->standings_count ?? 0;

            // Teams linked to this competition
            $teamsCount = Team::where('current_competition_id', $comp->id)->count();

            // Total players across teams in this competition
            $playersCount = Player::whereHas('currentTeam', function ($q) use ($comp) {
                $q->where('current_competition_id', $comp->id);
            })->count();

            // Evaluate Freshness
            $lastUpdated = $comp->updated_at;
            $status = 'missing';

            if ($lastUpdated) {
                if ($lastUpdated >= $sevenDaysAgo) {
                    $status = 'up_to_date';
                } elseif ($lastUpdated >= $thirtyDaysAgo) {
                    $status = 'needs_refresh';
                } else {
                    $status = 'stale';
                }
            }

            if ($standingsCount === 0 && $teamsCount === 0) {
                $status = 'missing';
            }

            return [
                'id' => $comp->id,
                'name' => $comp->name,
                'slug' => $comp->slug ?? strtolower(str_replace(' ', '_', $comp->name)),
                'country' => $comp->country?->name ?? 'International',
                'country_code' => $comp->country?->code,
                'tier' => $comp->tier ?? 1,
                'teams_count' => $teamsCount,
                'players_count' => $playersCount,
                'standings_count' => $standingsCount,
                'status' => $status,
                'last_synced_at' => $lastUpdated?->toIso8601String(),
                'latest_season_id' => $latestSeason?->id,
            ];
        })->toArray();
    }
}

