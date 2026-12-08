<?php

namespace App\Services\Scraper;

use App\Enums\Core\PlayerPosition;
use App\Enums\Core\PlayerPreferredFoot;
use App\Enums\Core\PlayerSubPosition;
use App\Models\Core\Competition;
use App\Models\Core\CompetitionSeason;
use App\Models\Core\Country;
use App\Models\Core\Manager;
use App\Models\Core\Player;
use App\Models\Core\Season;
use App\Models\Core\Standing;
use App\Models\Core\Team;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class DataIngestionService
{
    /**
     * Locate formatted JSON file from storage or FootballDB/output/formatted.
     */
    protected function getFormattedJson(string $filename): ?array
    {
        // 1. Try public storage (data/filename)
        if (Storage::disk('public')->exists("data/{$filename}")) {
            $content = Storage::disk('public')->get("data/{$filename}");
            return json_decode($content, true);
        }

        // 2. Try FootballDB project output path
        $projectPath = env('SCRAPER_PROJECT_PATH', base_path('../FootballDB'));
        $filePath = "{$projectPath}/output/formatted/{$filename}";
        if (File::exists($filePath)) {
            $content = File::get($filePath);
            return json_decode($content, true);
        }

        return null;
    }

    /**
     * Sync all available formatted files into PostgreSQL.
     */
    public function syncAll(): array
    {
        $stats = [
            'teams' => 0,
            'players' => 0,
            'managers' => 0,
            'standings' => 0,
        ];

        $stats['teams'] = $this->syncTeams();
        $stats['players'] = $this->syncPlayers();
        $stats['managers'] = $this->syncManagers();
        $stats['standings'] = $this->syncStandings();

        return $stats;
    }

    /**
     * Ingest formatted teams.
     */
    public function syncTeams(): int
    {
        $teams = $this->getFormattedJson('teams.json');
        if (!$teams || !is_array($teams)) {
            return 0;
        }

        $count = 0;
        DB::transaction(function () use ($teams, &$count) {
            foreach ($teams as $t) {
                if (empty($t['slug'])) {
                    continue;
                }

                $country = null;
                if (!empty($t['country_code'])) {
                    $country = Country::where('code', strtoupper($t['country_code']))->first();
                }
                if (!$country && !empty($t['country'])) {
                    $country = Country::where('name', $t['country'])->first();
                }

                Team::updateOrCreate(
                    ['slug' => $t['slug']],
                    [
                        'name' => $t['name'] ?? $t['slug'],
                        'country_id' => $country?->id,
                        'img_src' => $t['image_url'] ?? null,
                        'api_id' => $t['id'] ?? null,
                    ]
                );
                $count++;
            }
        });

        return $count;
    }

    /**
     * Ingest formatted players with normalized enums and relations.
     */
    public function syncPlayers(): int
    {
        $players = $this->getFormattedJson('players.json');
        if (!$players || !is_array($players)) {
            return 0;
        }

        $count = 0;
        // Chunk processing to avoid memory leaks
        foreach (array_chunk($players, 500) as $chunk) {
            DB::transaction(function () use ($chunk, &$count) {
                foreach ($chunk as $p) {
                    if (empty($p['slug'])) {
                        continue;
                    }

                    $country = null;
                    if (!empty($p['country_code'])) {
                        $country = Country::where('code', strtoupper($p['country_code']))->first();
                    }
                    if (!$country && !empty($p['nationality'])) {
                        $country = Country::where('name', $p['nationality'])->first();
                    }

                    $footInt = (int) ($p['preferred_foot'] ?? 0);
                    $preferredFoot = PlayerPreferredFoot::tryFrom($footInt) ?? PlayerPreferredFoot::UNKNOWN;

                    $posInt = (int) ($p['position_id'] ?? 2);
                    $position = PlayerPosition::tryFrom($posInt) ?? PlayerPosition::DEFENDER;

                    $subPosition = PlayerSubPosition::fromCode($p['sub_position'] ?? null);

                    $dob = (!empty($p['date_of_birth']) && strtolower($p['date_of_birth']) !== 'unknown')
                        ? $p['date_of_birth']
                        : null;

                    Player::updateOrCreate(
                        ['slug' => $p['slug']],
                        [
                            'name' => $p['name'] ?? $p['slug'],
                            'fullname' => $p['name'] ?? $p['slug'],
                            'position' => $position,
                            'sub_position' => $subPosition,
                            'date_of_birth' => $dob,
                            'country_id' => $country?->id,
                            'height_cm' => $p['height_cm'] ?? null,
                            'weight_kg' => $p['weight_kg'] ?? null,
                            'preferred_foot' => $preferredFoot,
                            'img_src' => $p['image_url'] ?? null,
                            'popularity' => min(100, (int)($p['rating'] ?? 50) + 10),
                            'rating' => $p['rating'] ?? null,
                            'market_value' => $p['market_value'] ?? null,
                            'api_id' => $p['id'] ?? null,
                        ]
                    );
                    $count++;
                }
            });
        }

        return $count;
    }

    /**
     * Ingest formatted managers.
     */
    public function syncManagers(): int
    {
        $managers = $this->getFormattedJson('managers.json');
        if (!$managers || !is_array($managers)) {
            return 0;
        }

        $count = 0;
        DB::transaction(function () use ($managers, &$count) {
            foreach ($managers as $m) {
                if (empty($m['slug'])) {
                    continue;
                }

                $country = null;
                if (!empty($m['country_code'])) {
                    $country = Country::where('code', strtoupper($m['country_code']))->first();
                }
                if (!$country && !empty($m['nationality'])) {
                    $country = Country::where('name', $m['nationality'])->first();
                }

                Manager::updateOrCreate(
                    ['slug' => $m['slug']],
                    [
                        'name' => $m['name'] ?? $m['slug'],
                        'nationality' => $m['nationality'] ?? null,
                        'country_id' => $country?->id,
                        'img_src' => $m['image_url'] ?? null,
                        'api_id' => $m['id'] ?? null,
                    ]
                );
                $count++;
            }
        });

        return $count;
    }

    /**
     * Ingest formatted standings.
     */
    public function syncStandings(): int
    {
        $standings = $this->getFormattedJson('standings.json');
        if (!$standings || !is_array($standings)) {
            return 0;
        }

        $count = 0;
        foreach ($standings as $sData) {
            $competition = Competition::where('slug', $sData['competition_slug'])
                ->orWhere('api_id', $sData['competition_id'])
                ->first();

            $seasonYear = (int) $sData['season'];
            $season = Season::where('end_year', $seasonYear)->first();
            if (!$season) {
                $season = Season::firstOrCreate(
                    ['name' => (string) $seasonYear],
                    ['start_year' => $seasonYear - 1, 'end_year' => $seasonYear]
                );
            }

            if (!$competition || !$season) {
                continue;
            }

            $teams = $sData['standings'] ?? [];
            $winnerTeam = null;
            if (!empty($teams)) {
                $winnerTeam = Team::where('api_id', $teams[0]['id'])->orWhere('slug', $teams[0]['slug'])->first();
            }

            $compSeason = CompetitionSeason::updateOrCreate(
                [
                    'competition_id' => $competition->id,
                    'season_id' => $season->id,
                ],
                [
                    'winner_team_id' => $winnerTeam?->id,
                ]
            );

            DB::transaction(function () use ($teams, $compSeason, &$count) {
                foreach ($teams as $t) {
                    $team = Team::where('api_id', $t['id'])->orWhere('slug', $t['slug'])->first();
                    if (!$team) {
                        continue;
                    }

                    Standing::updateOrCreate(
                        [
                            'competition_season_id' => $compSeason->id,
                            'team_id' => $team->id,
                        ],
                        [
                            'position' => $t['position'] ?? null,
                            'points' => $t['points'] ?? 0,
                            'played' => $t['played'] ?? 0,
                            'won' => $t['won'] ?? 0,
                            'drawn' => $t['drawn'] ?? 0,
                            'lost' => $t['lost'] ?? 0,
                            'goals_for' => $t['goals_for'] ?? 0,
                            'goals_against' => $t['goals_against'] ?? 0,
                            'goal_difference' => $t['goal_difference'] ?? 0,
                        ]
                    );
                    $count++;
                }
            });
        }

        return $count;
    }
}
