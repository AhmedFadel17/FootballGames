<?php

namespace App\Services\DataHealth;

use App\Models\Core\Competition;
use App\Models\Core\Player;
use App\Models\Core\Team;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

class EntityHealthCalculator
{
    public const STATUS_UP_TO_DATE = 'up_to_date';
    public const STATUS_NEEDS_REFRESH = 'needs_refresh';
    public const STATUS_STALE = 'stale';
    public const STATUS_MISSING = 'missing';

    public static function allowedStatuses(): array
    {
        return [
            self::STATUS_UP_TO_DATE,
            self::STATUS_NEEDS_REFRESH,
            self::STATUS_STALE,
            self::STATUS_MISSING,
        ];
    }

    /**
     * Enrich a Competition query with SQL aggregate coverage columns and optional health_status filter.
     */
    public function enrichCompetitionsQuery(Builder $query, ?string $healthStatus = null, ?int $currentYear = null): Builder
    {
        $year = $currentYear ?? (int) Carbon::now()->year;

        $query->select('competitions.*')
            ->withCount('currentTeams as teams_count')
            ->selectSub(function ($sub) {
                $sub->selectRaw('COUNT(DISTINCT cs.id)')
                    ->from('competition_seasons as cs')
                    ->whereColumn('cs.competition_id', 'competitions.id')
                    ->whereExists(function ($ex) {
                        $ex->select(DB::raw(1))
                            ->from('standings as st')
                            ->whereColumn('st.competition_season_id', 'cs.id');
                    });
            }, 'seasons_count')
            ->selectSub(function ($sub) {
                $sub->selectRaw('MIN(s.start_year)')
                    ->from('competition_seasons as cs')
                    ->join('seasons as s', 's.id', '=', 'cs.season_id')
                    ->whereColumn('cs.competition_id', 'competitions.id')
                    ->whereExists(function ($ex) {
                        $ex->select(DB::raw(1))
                            ->from('standings as st')
                            ->whereColumn('st.competition_season_id', 'cs.id');
                    });
            }, 'min_season_year')
            ->selectSub(function ($sub) {
                $sub->selectRaw('MAX(s.end_year)')
                    ->from('competition_seasons as cs')
                    ->join('seasons as s', 's.id', '=', 'cs.season_id')
                    ->whereColumn('cs.competition_id', 'competitions.id')
                    ->whereExists(function ($ex) {
                        $ex->select(DB::raw(1))
                            ->from('standings as st')
                            ->whereColumn('st.competition_season_id', 'cs.id');
                    });
            }, 'max_season_year')
            ->selectSub(function ($sub) use ($year) {
                $sub->selectRaw('CASE WHEN EXISTS (
                    SELECT 1 FROM competition_seasons cs
                    JOIN seasons s ON s.id = cs.season_id
                    WHERE cs.competition_id = competitions.id
                      AND s.end_year >= ?
                      AND EXISTS (SELECT 1 FROM standings st WHERE st.competition_season_id = cs.id)
                ) THEN 1 ELSE 0 END', [$year]);
            }, 'has_current_standings');

        if ($healthStatus && in_array($healthStatus, self::allowedStatuses(), true)) {
            $this->applyCompetitionHealthStatusFilter($query, $healthStatus);
        }

        return $query;
    }

    /**
     * Enrich a Team query with SQL aggregate coverage columns and optional health_status filter.
     */
    public function enrichTeamsQuery(Builder $query, ?string $healthStatus = null): Builder
    {
        $query->select('teams.*')
            ->withCount('currentSquad as squad_count')
            ->withCount('currentManager as managers_count')
            ->selectSub(function ($sub) {
                $sub->selectRaw('COUNT(DISTINCT cs.season_id)')
                    ->from('standings as st')
                    ->join('competition_seasons as cs', 'cs.id', '=', 'st.competition_season_id')
                    ->whereColumn('st.team_id', 'teams.id');
            }, 'standings_seasons_count');

        if ($healthStatus && in_array($healthStatus, self::allowedStatuses(), true)) {
            $this->applyTeamHealthStatusFilter($query, $healthStatus);
        }

        return $query;
    }

    /**
     * Enrich a Player query with SQL aggregate coverage columns and optional health_status filter.
     */
    public function enrichPlayersQuery(Builder $query, ?string $healthStatus = null): Builder
    {
        $query->select('players.*')
            ->withCount('careerSeasonStats as career_seasons_count')
            ->withCount('careerSummaries as career_summaries_count')
            ->withCount('teamPeriods as team_periods_count')
            ->withCount('transfers as transfers_count');

        if ($healthStatus && in_array($healthStatus, self::allowedStatuses(), true)) {
            $this->applyPlayerHealthStatusFilter($query, $healthStatus);
        }

        return $query;
    }

    /**
     * Compute per-competition health_score, health_status, and coverage payload.
     */
    public function competitionHealth(Competition $competition): array
    {
        $seasonsCount = (int) ($competition->seasons_count ?? 0);
        $teamsCount = (int) ($competition->teams_count ?? 0);
        $minSeasonYear = $competition->min_season_year !== null ? (int) $competition->min_season_year : null;
        $maxSeasonYear = $competition->max_season_year !== null ? (int) $competition->max_season_year : null;
        $hasCurrentStandings = (bool) ($competition->has_current_standings ?? false);

        // Metadata: 20% (5 pts each)
        $metaScore = 0;
        if (!empty($competition->img_src)) $metaScore += 5;
        if (!empty($competition->slug)) $metaScore += 5;
        if (!empty($competition->country_id)) $metaScore += 5;
        if ($competition->tier !== null) $metaScore += 5;

        // Current season standings: 35%
        $currentScore = $hasCurrentStandings ? 35 : 0;

        // Historical depth (up to 5 seasons): 25%
        $depthScore = (int) round((min($seasonsCount, 5) / 5) * 25);

        // Teams populated: 20%
        $teamsScore = $teamsCount > 0 ? 20 : 0;

        $healthScore = min(100, $metaScore + $currentScore + $depthScore + $teamsScore);

        $isMissing = ($seasonsCount === 0 && $teamsCount === 0);
        $status = $this->resolveFreshnessStatus($competition->updated_at, $isMissing);

        return [
            'health_score' => $healthScore,
            'health_status' => $status,
            'seasons_count' => $seasonsCount,
            'min_season_year' => $minSeasonYear,
            'max_season_year' => $maxSeasonYear,
            'teams_count' => $teamsCount,
            'has_current_standings' => $hasCurrentStandings,
            'last_synced_at' => $competition->updated_at?->toIso8601String(),
        ];
    }

    /**
     * Compute per-team health_score, health_status, and coverage payload.
     */
    public function teamHealth(Team $team): array
    {
        $squadCount = (int) ($team->squad_count ?? 0);
        $hasManager = ((int) ($team->managers_count ?? 0)) > 0 || (bool) ($team->has_manager ?? false);
        $standingsSeasonsCount = (int) ($team->standings_seasons_count ?? 0);

        // Metadata: 25% (6.25 pts each)
        $metaFields = 0;
        if (!empty($team->img_src)) $metaFields++;
        if (!empty($team->slug)) $metaFields++;
        if (!empty($team->country_id)) $metaFields++;
        if (!empty($team->current_competition_id)) $metaFields++;
        $metaScore = (int) round(($metaFields / 4) * 25);

        // Squad populated (up to 15 players): 40%
        $squadScore = (int) round((min($squadCount, 15) / 15) * 40);

        // Manager assigned: 15%
        $managerScore = $hasManager ? 15 : 0;

        // Standings history: 20%
        $standingsScore = $standingsSeasonsCount > 0 ? 20 : 0;

        $healthScore = min(100, $metaScore + $squadScore + $managerScore + $standingsScore);

        $isMissing = ($squadCount === 0 && $standingsSeasonsCount === 0);
        $status = $this->resolveFreshnessStatus($team->updated_at, $isMissing);

        return [
            'health_score' => $healthScore,
            'health_status' => $status,
            'squad_count' => $squadCount,
            'has_manager' => $hasManager,
            'standings_seasons_count' => $standingsSeasonsCount,
            'last_synced_at' => $team->updated_at?->toIso8601String(),
        ];
    }

    /**
     * Compute per-player health_score, health_status, and coverage payload.
     */
    public function playerHealth(Player $player): array
    {
        $careerSeasonsCount = (int) ($player->career_seasons_count ?? 0);
        $careerSummariesCount = (int) ($player->career_summaries_count ?? 0);
        $teamPeriodsCount = (int) ($player->team_periods_count ?? 0);
        $transfersCount = (int) ($player->transfers_count ?? 0);

        // Core bio: 35% (4 fields)
        $bioFields = 0;
        if (!empty($player->img_src)) $bioFields++;
        if (!empty($player->date_of_birth)) $bioFields++;
        if ($player->position !== null) $bioFields++;
        if (!empty($player->country_id)) $bioFields++;
        $bioScore = (int) round(($bioFields / 4) * 35);

        // Physical & valuation: 25%
        $physScore = 0;
        if (!empty($player->height_cm)) $physScore += 5;
        if (!empty($player->weight_kg)) $physScore += 5;
        if ($player->preferred_foot !== null) $physScore += 5;
        if ($player->rating !== null && $player->rating > 0) $physScore += 5;
        if ($player->market_value !== null && $player->market_value > 0) $physScore += 5;

        // Career history: 40%
        $hasCareer = ($careerSeasonsCount > 0 || $careerSummariesCount > 0 || $teamPeriodsCount > 0);
        $careerScore = $hasCareer ? 40 : 0;

        $healthScore = min(100, $bioScore + $physScore + $careerScore);

        $incompleteBio = empty($player->date_of_birth) || $player->position === null || empty($player->country_id);
        $isMissing = !$hasCareer && $incompleteBio;
        $status = $this->resolveFreshnessStatus($player->updated_at, $isMissing);

        return [
            'health_score' => $healthScore,
            'health_status' => $status,
            'career_seasons_count' => $careerSeasonsCount,
            'transfers_count' => $transfersCount,
            'last_synced_at' => $player->updated_at?->toIso8601String(),
        ];
    }

    private function resolveFreshnessStatus($updatedAt, bool $isMissing): string
    {
        if ($isMissing) {
            return self::STATUS_MISSING;
        }

        if (!$updatedAt) {
            return self::STATUS_STALE;
        }

        $carbon = $updatedAt instanceof Carbon ? $updatedAt : Carbon::parse($updatedAt);

        if ($carbon->greaterThanOrEqualTo(Carbon::now()->subDays(7))) {
            return self::STATUS_UP_TO_DATE;
        }

        if ($carbon->greaterThanOrEqualTo(Carbon::now()->subDays(30))) {
            return self::STATUS_NEEDS_REFRESH;
        }

        return self::STATUS_STALE;
    }

    private function applyCompetitionHealthStatusFilter(Builder $query, string $healthStatus): void
    {
        $hasData = function (Builder $q) {
            $q->whereHas('currentTeams')
                ->orWhereHas('competitionSeasons', function ($cs) {
                    $cs->whereHas('standings');
                });
        };

        if ($healthStatus === self::STATUS_MISSING) {
            $query->whereDoesntHave('currentTeams')
                ->whereDoesntHave('competitionSeasons', function ($cs) {
                    $cs->whereHas('standings');
                });
            return;
        }

        $query->where($hasData);
        $this->applyFreshnessDateFilter($query, 'competitions.updated_at', $healthStatus);
    }

    private function applyTeamHealthStatusFilter(Builder $query, string $healthStatus): void
    {
        if ($healthStatus === self::STATUS_MISSING) {
            $query->whereDoesntHave('currentSquad')
                ->whereDoesntHave('standings');
            return;
        }

        $query->where(function (Builder $q) {
            $q->whereHas('currentSquad')
                ->orWhereHas('standings');
        });
        $this->applyFreshnessDateFilter($query, 'teams.updated_at', $healthStatus);
    }

    private function applyPlayerHealthStatusFilter(Builder $query, string $healthStatus): void
    {
        $hasCareer = function (Builder $q) {
            $q->whereHas('careerSeasonStats')
                ->orWhereHas('careerSummaries')
                ->orWhereHas('teamPeriods');
        };

        if ($healthStatus === self::STATUS_MISSING) {
            $query->whereDoesntHave('careerSeasonStats')
                ->whereDoesntHave('careerSummaries')
                ->whereDoesntHave('teamPeriods')
                ->where(function (Builder $q) {
                    $q->whereNull('players.date_of_birth')
                        ->orWhereNull('players.position')
                        ->orWhereNull('players.country_id');
                });
            return;
        }

        $query->where(function (Builder $q) use ($hasCareer) {
            $q->where($hasCareer)
                ->orWhere(function (Builder $bio) {
                    $bio->whereNotNull('players.date_of_birth')
                        ->whereNotNull('players.position')
                        ->whereNotNull('players.country_id');
                });
        });
        $this->applyFreshnessDateFilter($query, 'players.updated_at', $healthStatus);
    }

    private function applyFreshnessDateFilter(Builder $query, string $column, string $healthStatus): void
    {
        $sevenDaysAgo = Carbon::now()->subDays(7);
        $thirtyDaysAgo = Carbon::now()->subDays(30);

        if ($healthStatus === self::STATUS_UP_TO_DATE) {
            $query->where($column, '>=', $sevenDaysAgo);
        } elseif ($healthStatus === self::STATUS_NEEDS_REFRESH) {
            $query->where($column, '<', $sevenDaysAgo)
                ->where($column, '>=', $thirtyDaysAgo);
        } elseif ($healthStatus === self::STATUS_STALE) {
            $query->where(function (Builder $q) use ($column, $thirtyDaysAgo) {
                $q->where($column, '<', $thirtyDaysAgo)
                    ->orWhereNull($column);
            });
        }
    }
}
