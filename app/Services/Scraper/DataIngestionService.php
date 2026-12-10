<?php

namespace App\Services\Scraper;

use App\Enums\Core\CompetitionType;
use App\Enums\Core\PlayerPosition;
use App\Enums\Core\PlayerPreferredFoot;
use App\Enums\Core\PlayerSubPosition;
use App\Enums\Core\TransferType;
use App\Models\Core\Competition;
use App\Models\Core\CompetitionSeason;
use App\Models\Core\Country;
use App\Models\Core\Manager;
use App\Models\Core\ManagerTeamPeriod;
use App\Models\Core\Player;
use App\Models\Core\PlayerCareerSummary;
use App\Models\Core\PlayerSeasonStat;
use App\Models\Core\PlayerTeamPeriod;
use App\Models\Core\ScrapingJobError;
use App\Models\Core\Season;
use App\Models\Core\Standing;
use App\Models\Core\Team;
use App\Models\Core\Transfer;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use JsonMachine\Items;
use JsonMachine\JsonDecoder\ExtJsonDecoder;

class DataIngestionService
{
    /** @var array<string, string|null> */
    protected array $lastResolvedSources = [];

    /** @var array<string, int> */
    protected array $skippedCounts = [];

    protected ?int $activeJobId = null;
    protected ?string $activeErrorLogPath = null;
    protected int $errorCount = 0;

    protected function recordItemError(string $entityType, ?string $identifier, array $payload, \Throwable $e): void
    {
        $this->errorCount++;
        $message = $e->getMessage();

        if ($this->activeJobId) {
            try {
                ScrapingJobError::create([
                    'scraping_job_id' => $this->activeJobId,
                    'entity_type' => $entityType,
                    'identifier' => $identifier,
                    'payload' => $payload,
                    'error_message' => $message,
                    'status' => 'pending',
                    'attempts' => 1,
                ]);
            } catch (\Throwable) {
                // Ignore secondary logging failure
            }
        }

        if ($this->activeErrorLogPath) {
            try {
                $dir = dirname($this->activeErrorLogPath);
                if (!File::isDirectory($dir)) {
                    File::makeDirectory($dir, 0755, true);
                }
                $line = json_encode([
                    'timestamp' => now()->toIso8601String(),
                    'entity_type' => $entityType,
                    'identifier' => $identifier,
                    'error' => $message,
                    'payload' => $payload,
                ], JSON_UNESCAPED_UNICODE) . PHP_EOL;
                File::append($this->activeErrorLogPath, $line);
            } catch (\Throwable) {
                // Ignore file append failure
            }
        }
    }

    public function retryError(ScrapingJobError $error): bool
    {
        $payload = is_array($error->payload) ? $error->payload : [];
        $error->attempts = ($error->attempts ?? 0) + 1;

        try {
            match ($error->entity_type) {
                'team', 'teams' => $this->upsertTeamBatch([$payload]),
                default => null,
            };
            $error->status = 'resolved';
            $error->save();
            return true;
        } catch (\Throwable $e) {
            $error->error_message = $e->getMessage();
            $error->status = 'pending';
            $error->save();
            return false;
        }
    }

    /**
     * Resolve formatted JSON path prioritizing FootballDB/output/formatted/
     * before optional legacy storage/app/public/data/ fallback.
     */
    public function resolveFormattedPath(string $filename): ?string
    {
        $projectPath = rtrim((string) config('scraper.project_path', base_path('../FootballDB')), '/\\');
        $primaryPath = $projectPath . DIRECTORY_SEPARATOR . 'output' . DIRECTORY_SEPARATOR . 'formatted' . DIRECTORY_SEPARATOR . $filename;

        if (File::exists($primaryPath)) {
            $this->lastResolvedSources[$filename] = $primaryPath;
            return $primaryPath;
        }

        if ((bool) config('scraper.allow_legacy_fallback', false)) {
            if (Storage::disk('public')->exists("data/{$filename}")) {
                $legacyPath = Storage::disk('public')->path("data/{$filename}");
                $this->lastResolvedSources[$filename] = $legacyPath;
                return $legacyPath;
            }
        }

        $this->lastResolvedSources[$filename] = null;
        return null;
    }

    /**
     * Stream a JSON array file item-by-item with bounded memory via JsonMachine.
     */
    protected function streamJsonArray(string $filePath): \Generator
    {
        if (!File::exists($filePath) || File::size($filePath) === 0) {
            return;
        }

        $items = Items::fromFile($filePath, [
            'decoder' => new ExtJsonDecoder(true),
        ]);

        foreach ($items as $item) {
            if (is_array($item)) {
                yield $item;
            }
        }
    }

    protected function bumpSkipped(string $bucket, int $amount = 1): void
    {
        $this->skippedCounts[$bucket] = ($this->skippedCounts[$bucket] ?? 0) + $amount;
    }

    /**
     * Sync all formatted datasets in strict foreign-key dependency order.
     */
    public function syncAll(?callable $onProgress = null): array
    {
        return $this->syncTarget('all', null, $onProgress);
    }

    /**
     * Sync either the full ecosystem ('all') or a scoped entity family.
     */
    public function syncTarget(?string $targetType = 'all', ?string $identifier = null, ?callable $onProgress = null, array $options = []): array
    {
        $this->lastResolvedSources = [];
        $this->skippedCounts = [];
        $this->activeJobId = isset($options['job_id']) ? (int) $options['job_id'] : null;
        $this->activeErrorLogPath = $options['error_log_path'] ?? null;
        $this->errorCount = 0;

        $shouldStop = $options['shouldStop'] ?? null;
        $onCheckpoint = $options['onCheckpoint'] ?? null;
        $existingCheckpoint = is_array($options['checkpoint'] ?? null) ? $options['checkpoint'] : [];
        $existingStages = is_array($existingCheckpoint['stages'] ?? null) ? $existingCheckpoint['stages'] : [];

        $stats = [
            'competitions' => 0,
            'teams' => 0,
            'players' => 0,
            'managers' => 0,
            'standings' => 0,
            'player_season_stats' => 0,
            'player_career_summaries' => 0,
            'transfers' => 0,
            'player_team_periods' => 0,
            'manager_team_periods' => 0,
            'honours' => 0,
        ];

        $target = $targetType ?: 'all';
        $stagePlan = [
            ['key' => 'competitions', 'pct' => 10, 'msg' => 'Syncing competition metadata...', 'match' => ['all', 'competition']],
            ['key' => 'teams', 'pct' => 22, 'msg' => 'Syncing teams...', 'match' => ['all', 'standings', 'team']],
            ['key' => 'players', 'pct' => 36, 'msg' => 'Syncing players...', 'match' => ['all', 'team', 'player']],
            ['key' => 'managers', 'pct' => 48, 'msg' => 'Syncing managers...', 'match' => ['all', 'team']],
            ['key' => 'standings', 'pct' => 58, 'msg' => 'Syncing standings...', 'match' => ['all', 'standings']],
            ['key' => 'careers', 'pct' => 70, 'msg' => 'Syncing player club & national careers...', 'match' => ['all', 'player']],
            ['key' => 'transfers', 'pct' => 82, 'msg' => 'Syncing transfers...', 'match' => ['all', 'transfers', 'player']],
            ['key' => 'team_periods', 'pct' => 90, 'msg' => 'Syncing player & manager team periods...', 'match' => ['all', 'team', 'player']],
            ['key' => 'honours', 'pct' => 96, 'msg' => 'Syncing team honours...', 'match' => ['all', 'team_honours']],
        ];

        $stagesState = [];
        foreach ($stagePlan as $s) {
            if (in_array($target, $s['match'], true)) {
                $prev = $existingStages[$s['key']] ?? null;
                $stagesState[$s['key']] = [
                    'status' => ($prev['status'] ?? 'pending') === 'completed' ? 'completed' : 'pending',
                    'processed' => (int) ($prev['processed'] ?? 0),
                    'errors' => (int) ($prev['errors'] ?? 0),
                ];
            }
        }

        $emit = function (int $pct, string $stageKey, string $msg) use ($onProgress, $onCheckpoint, &$stagesState): void {
            if ($onProgress) {
                $onProgress($pct, $stageKey, $msg);
            }
            if ($onCheckpoint) {
                $onCheckpoint([
                    'stage' => $stageKey,
                    'stages' => $stagesState,
                    'error_count' => $this->errorCount,
                ], $pct, $stageKey, $msg);
            }
        };

        foreach ($stagePlan as $s) {
            $key = $s['key'];
            if (!isset($stagesState[$key])) {
                continue;
            }
            if ($stagesState[$key]['status'] === 'completed') {
                continue;
            }

            if (is_callable($shouldStop)) {
                $signal = $shouldStop();
                if ($signal === 'paused' || $signal === 'cancelled') {
                    $stagesState[$key]['status'] = $signal;
                    $stats['_stopped'] = $signal;
                    $stats['_checkpoint'] = [
                        'stage' => $key,
                        'stages' => $stagesState,
                        'error_count' => $this->errorCount,
                    ];
                    return $stats;
                }
            }

            $stagesState[$key]['status'] = 'running';
            $errorsBefore = $this->errorCount;
            $emit($s['pct'], $key, $s['msg']);

            try {
                $processed = 0;
                if ($key === 'competitions') {
                    $processed = $stats['competitions'] = $this->syncCompetitions($target === 'competition' ? $identifier : null);
                } elseif ($key === 'teams') {
                    $processed = $stats['teams'] = $this->syncTeams($target === 'team' ? $identifier : null);
                } elseif ($key === 'players') {
                    $processed = $stats['players'] = $this->syncPlayers($target === 'player' ? $identifier : null);
                } elseif ($key === 'managers') {
                    $processed = $stats['managers'] = $this->syncManagers();
                } elseif ($key === 'standings') {
                    $processed = $stats['standings'] = $this->syncStandings($target === 'standings' ? $identifier : null);
                } elseif ($key === 'careers') {
                    $careerStats = $this->syncCareers($target === 'player' ? $identifier : null);
                    $stats['player_season_stats'] = $careerStats['player_season_stats'];
                    $stats['player_career_summaries'] = $careerStats['player_career_summaries'];
                    $processed = $careerStats['player_season_stats'] + $careerStats['player_career_summaries'];
                } elseif ($key === 'transfers') {
                    $transferStats = $this->syncTransfers(in_array($target, ['transfers', 'player'], true) ? $identifier : null);
                    $stats['transfers'] = $transferStats['transfers'];
                    $stats['player_team_periods'] += $transferStats['player_team_periods'];
                    $processed = $transferStats['transfers'];
                } elseif ($key === 'team_periods') {
                    $periodStats = $this->syncTeamPeriods($target === 'player' ? $identifier : null);
                    $stats['player_team_periods'] += $periodStats['player_team_periods'];
                    $stats['manager_team_periods'] += $periodStats['manager_team_periods'];
                    $processed = $periodStats['player_team_periods'] + $periodStats['manager_team_periods'];
                } elseif ($key === 'honours') {
                    $processed = $stats['honours'] = $this->syncTeamHonours($target === 'team_honours' ? $identifier : null);
                }

                $stagesState[$key]['status'] = 'completed';
                $stagesState[$key]['processed'] = $processed;
                $stagesState[$key]['errors'] = $this->errorCount - $errorsBefore;
                $emit($s['pct'], $key, "Completed {$key} ({$processed} records)");
            } catch (\Throwable $e) {
                $this->recordItemError($key, $identifier, ['stage' => $key], $e);
                $stagesState[$key]['status'] = 'failed';
                $stagesState[$key]['errors'] = $this->errorCount - $errorsBefore;
                $emit($s['pct'], $key, "Stage {$key} encountered an error and was logged: {$e->getMessage()}");
            }
        }

        $stats['_checkpoint'] = [
            'stage' => 'completed',
            'stages' => $stagesState,
            'error_count' => $this->errorCount,
        ];
        $stats['_error_count'] = $this->errorCount;

        $stats['skipped'] = $this->skippedCounts;
        $stats['sources'] = $this->lastResolvedSources;

        return $stats;
    }

    /**
     * Ingest formatted competition metadata.
     */
    public function syncCompetitions(?string $onlySlug = null): int
    {
        $path = $this->resolveFormattedPath('competitions.json');
        if (!$path) {
            return 0;
        }

        $count = 0;
        $buffer = [];
        foreach ($this->streamJsonArray($path) as $c) {
            $slug = $c['slug'] ?? $c['key'] ?? null;
            if (empty($slug)) {
                $this->bumpSkipped('competitions');
                continue;
            }
            if ($onlySlug && $slug !== $onlySlug && ($c['key'] ?? null) !== $onlySlug) {
                continue;
            }
            $buffer[] = $c;
            if (count($buffer) >= 200) {
                $count += $this->upsertCompetitionBatch($buffer);
                $buffer = [];
            }
        }
        if (!empty($buffer)) {
            $count += $this->upsertCompetitionBatch($buffer);
        }

        return $count;
    }

    protected function upsertCompetitionBatch(array $batch): int
    {
        $count = 0;
        DB::transaction(function () use ($batch, &$count) {
            foreach ($batch as $c) {
                $slug = $c['slug'] ?? $c['key'];
                $country = $this->resolveCountry($c['country_code'] ?? null, $c['country'] ?? null);
                $existing = Competition::where('slug', $slug)
                    ->when(!empty($c['api_id']), fn ($q) => $q->orWhere('api_id', (int) $c['api_id']))
                    ->first();

                $countryId = $country?->id ?? $existing?->country_id;
                if (!$countryId) {
                    $this->bumpSkipped('competitions');
                    continue;
                }

                $type = $this->mapCompetitionType($c['type'] ?? null);

                if ($existing) {
                    $existing->update([
                        'name' => $c['name'] ?? $existing->name,
                        'slug' => $slug,
                        'api_id' => !empty($c['api_id']) ? (int) $c['api_id'] : $existing->api_id,
                        'country_id' => $countryId,
                        'type' => $type,
                        'tier' => $c['tier'] ?? $existing->tier,
                    ]);
                } else {
                    Competition::create([
                        'name' => $c['name'] ?? $slug,
                        'slug' => $slug,
                        'api_id' => !empty($c['api_id']) ? (int) $c['api_id'] : null,
                        'country_id' => $countryId,
                        'type' => $type,
                        'tier' => $c['tier'] ?? null,
                        'is_active' => true,
                    ]);
                }
                $count++;
            }
        });

        return $count;
    }

    /**
     * Ingest formatted teams.
     */
    public function syncTeams(?string $onlySlug = null): int
    {
        $path = $this->resolveFormattedPath('teams.json');
        if (!$path) {
            return 0;
        }

        $count = 0;
        $buffer = [];
        foreach ($this->streamJsonArray($path) as $t) {
            if (empty($t['slug'])) {
                $this->bumpSkipped('teams');
                continue;
            }
            if ($onlySlug && $t['slug'] !== $onlySlug) {
                continue;
            }
            $buffer[] = $t;
            if (count($buffer) >= 500) {
                $count += $this->upsertTeamBatch($buffer);
                $buffer = [];
            }
        }
        if (!empty($buffer)) {
            $count += $this->upsertTeamBatch($buffer);
        }

        return $count;
    }

    protected function upsertTeamBatch(array $batch): int
    {
        $count = 0;
        DB::transaction(function () use ($batch, &$count) {
            foreach ($batch as $t) {
                $existing = Team::where('slug', $t['slug'])->first();
                $country = $this->resolveCountry($t['country_code'] ?? null, $t['country'] ?? null);
                $countryId = $country?->id ?? $existing?->country_id;

                if ($countryId === null) {
                    $this->bumpSkipped('teams');
                    continue;
                }

                Team::updateOrCreate(
                    ['slug' => $t['slug']],
                    [
                        'name' => $t['name'] ?? $t['slug'],
                        'country_id' => $countryId,
                        'img_src' => $t['image_url'] ?? $existing?->img_src,
                        'api_id' => !empty($t['id']) && is_numeric($t['id']) ? (int) $t['id'] : $existing?->api_id,
                    ]
                );
                $count++;
            }
        });

        return $count;
    }

    /**
     * Ingest formatted players with normalized enums and relations (streamed in chunks).
     */
    public function syncPlayers(?string $onlySlug = null): int
    {
        $path = $this->resolveFormattedPath('players.json');
        if (!$path) {
            return 0;
        }

        $count = 0;
        $buffer = [];
        foreach ($this->streamJsonArray($path) as $p) {
            if (empty($p['slug'])) {
                $this->bumpSkipped('players');
                continue;
            }
            if ($onlySlug && $p['slug'] !== $onlySlug) {
                continue;
            }
            $buffer[] = $p;
            if (count($buffer) >= 500) {
                $count += $this->upsertPlayerBatch($buffer);
                $buffer = [];
            }
        }
        if (!empty($buffer)) {
            $count += $this->upsertPlayerBatch($buffer);
        }

        return $count;
    }

    protected function upsertPlayerBatch(array $chunk): int
    {
        $count = 0;
        DB::transaction(function () use ($chunk, &$count) {
            foreach ($chunk as $p) {
                $country = $this->resolveCountry($p['country_code'] ?? null, $p['nationality'] ?? null);

                $footInt = (int) ($p['preferred_foot'] ?? 0);
                $preferredFoot = PlayerPreferredFoot::tryFrom($footInt) ?? PlayerPreferredFoot::UNKNOWN;

                $posInt = (int) ($p['position_id'] ?? 2);
                $position = PlayerPosition::tryFrom($posInt) ?? PlayerPosition::DEFENDER;

                $subPosition = PlayerSubPosition::fromCode($p['sub_position'] ?? null);

                $dob = (!empty($p['date_of_birth']) && strtolower((string) $p['date_of_birth']) !== 'unknown')
                    ? $p['date_of_birth']
                    : null;

                $currentTeamId = null;
                if (!empty($p['teams']) && is_array($p['teams'])) {
                    $latestTeamSlug = $p['teams'][0]['team_slug'] ?? null;
                    if ($latestTeamSlug) {
                        $currentTeamId = Team::where('slug', $latestTeamSlug)->value('id');
                    }
                }

                $attributes = [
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
                    'popularity' => min(100, (int) ($p['rating'] ?? 50) + 10),
                    'rating' => $p['rating'] ?? null,
                    'market_value' => $p['market_value'] ?? null,
                    'api_id' => !empty($p['id']) && is_numeric($p['id']) ? (int) $p['id'] : null,
                ];

                if ($currentTeamId) {
                    $attributes['current_team_id'] = $currentTeamId;
                }

                Player::updateOrCreate(['slug' => $p['slug']], $attributes);
                $count++;
            }
        });

        return $count;
    }

    /**
     * Ingest formatted managers without dropping attributes on non-fillable columns.
     */
    public function syncManagers(): int
    {
        $path = $this->resolveFormattedPath('managers.json');
        if (!$path) {
            return 0;
        }

        $count = 0;
        $buffer = [];
        foreach ($this->streamJsonArray($path) as $m) {
            if (empty($m['slug'])) {
                $this->bumpSkipped('managers');
                continue;
            }
            $buffer[] = $m;
            if (count($buffer) >= 500) {
                $count += $this->upsertManagerBatch($buffer);
                $buffer = [];
            }
        }
        if (!empty($buffer)) {
            $count += $this->upsertManagerBatch($buffer);
        }

        return $count;
    }

    protected function upsertManagerBatch(array $batch): int
    {
        $count = 0;
        DB::transaction(function () use ($batch, &$count) {
            foreach ($batch as $m) {
                $country = $this->resolveCountry($m['country_code'] ?? null, $m['nationality'] ?? null);

                $currentTeamId = null;
                if (!empty($m['teams']) && is_array($m['teams'])) {
                    $latestTeamSlug = $m['teams'][0]['team_slug'] ?? null;
                    if ($latestTeamSlug) {
                        $currentTeamId = Team::where('slug', $latestTeamSlug)->value('id');
                    }
                }

                $attributes = [
                    'name' => $m['name'] ?? $m['slug'],
                    'country_id' => $country?->id,
                    'img_src' => $m['image_url'] ?? null,
                    'api_id' => !empty($m['id']) && is_numeric($m['id']) ? (int) $m['id'] : null,
                ];

                if ($currentTeamId) {
                    $attributes['current_team_id'] = $currentTeamId;
                }

                Manager::updateOrCreate(['slug' => $m['slug']], $attributes);
                $count++;
            }
        });

        return $count;
    }

    /**
     * Ingest formatted standings.
     */
    public function syncStandings(?string $onlyCompSlug = null): int
    {
        $path = $this->resolveFormattedPath('standings.json');
        if (!$path) {
            return 0;
        }

        $count = 0;
        foreach ($this->streamJsonArray($path) as $sData) {
            $compSlug = $sData['competition_slug'] ?? null;
            if ($onlyCompSlug && $compSlug !== $onlyCompSlug) {
                continue;
            }

            $competition = Competition::where('slug', $compSlug)
                ->when(!empty($sData['competition_id']), fn ($q) => $q->orWhere('api_id', (int) $sData['competition_id']))
                ->first();

            $seasonYear = (int) ($sData['season'] ?? 0);
            if (!$competition || $seasonYear <= 0) {
                $this->bumpSkipped('standings');
                continue;
            }

            $season = $this->resolveOrCreateSeasonByYear($seasonYear);
            $teams = $sData['standings'] ?? [];
            $winnerTeam = null;
            if (!empty($teams)) {
                $winnerTeam = $this->findTeam($teams[0]['id'] ?? null, $teams[0]['slug'] ?? null);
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
                    $team = $this->findTeam($t['id'] ?? null, $t['slug'] ?? null);
                    if (!$team) {
                        $this->bumpSkipped('standings');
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

    /**
     * Stream and idempotently ingest club careers, national careers, and career summaries.
     */
    public function syncCareers(?string $onlyPlayerSlug = null): array
    {
        $path = $this->resolveFormattedPath('careers.json');
        if (!$path) {
            return ['player_season_stats' => 0, 'player_career_summaries' => 0];
        }

        $statsCount = 0;
        $summariesCount = 0;

        foreach ($this->streamJsonArray($path) as $record) {
            $slug = $record['player_slug'] ?? null;
            if (empty($slug)) {
                $this->bumpSkipped('careers');
                continue;
            }
            if ($onlyPlayerSlug && $slug !== $onlyPlayerSlug) {
                continue;
            }

            $player = Player::where('slug', $slug)->first();
            if (!$player) {
                $this->bumpSkipped('careers');
                continue;
            }

            DB::transaction(function () use ($record, $player, &$statsCount, &$summariesCount) {
                // Club + national season stats
                $allEntries = array_merge(
                    $record['career'] ?? [],
                    $record['national_career'] ?? []
                );

                foreach ($allEntries as $entry) {
                    $teamSlug = $entry['club_slug'] ?? $entry['team_slug'] ?? null;
                    $teamId = $teamSlug ? Team::where('slug', $teamSlug)->value('id') : null;
                    $compSlug = $entry['competition_slug'] ?? null;
                    $compId = $compSlug ? Competition::where('slug', $compSlug)->value('id') : null;
                    $seasonId = $this->resolveSeasonId($entry['season'] ?? null);
                    $isDetail = (bool) ($entry['is_detail'] ?? true);

                    PlayerSeasonStat::updateOrCreate(
                        [
                            'player_id' => $player->id,
                            'team_id' => $teamId,
                            'competition_id' => $compId,
                            'season_id' => $seasonId,
                            'is_detail' => $isDetail,
                        ],
                        [
                            'appearances' => (int) ($entry['appearances'] ?? 0),
                            'goals' => (int) ($entry['goals'] ?? 0),
                            'assists' => (int) ($entry['assists'] ?? 0),
                            'yellow_cards' => (int) ($entry['yellow_cards'] ?? 0),
                            'red_cards' => (int) ($entry['red_cards'] ?? 0),
                            'matches_started' => (int) ($entry['matches_started'] ?? 0),
                            'matches_from_bench' => (int) ($entry['matches_from_bench'] ?? 0),
                            'minutes' => (int) ($entry['minutes'] ?? 0),
                            'age' => isset($entry['age']) && is_numeric($entry['age']) ? (int) $entry['age'] : null,
                            'points' => isset($entry['points']) && is_numeric($entry['points']) ? (float) $entry['points'] : null,
                            'elo' => isset($entry['elo']) && is_numeric($entry['elo']) ? (int) $entry['elo'] : null,
                        ]
                    );
                    $statsCount++;
                }

                // Career summaries
                foreach ($record['career_summary'] ?? [] as $summary) {
                    $teamSlug = $summary['team_slug'] ?? $summary['club_slug'] ?? null;
                    $teamId = $teamSlug ? Team::where('slug', $teamSlug)->value('id') : null;
                    if (!$teamId) {
                        $this->bumpSkipped('player_career_summaries');
                        continue;
                    }

                    PlayerCareerSummary::updateOrCreate(
                        [
                            'player_id' => $player->id,
                            'team_id' => $teamId,
                        ],
                        [
                            'appearances' => (int) ($summary['appearances'] ?? 0),
                            'goals' => (int) ($summary['goals'] ?? 0),
                            'assists' => (int) ($summary['assists'] ?? 0),
                            'yellow_cards' => (int) ($summary['yellow_cards'] ?? 0),
                            'red_cards' => (int) ($summary['red_cards'] ?? 0),
                            'matches_started' => (int) ($summary['matches_started'] ?? 0),
                            'matches_from_bench' => (int) ($summary['matches_from_bench'] ?? 0),
                            'minutes' => (int) ($summary['minutes'] ?? 0),
                            'points' => isset($summary['points']) && is_numeric($summary['points']) ? (float) $summary['points'] : null,
                            'elo' => isset($summary['elo']) && is_numeric($summary['elo']) ? (int) $summary['elo'] : null,
                        ]
                    );
                    $summariesCount++;
                }
            });
        }

        return [
            'player_season_stats' => $statsCount,
            'player_career_summaries' => $summariesCount,
        ];
    }

    /**
     * Stream and idempotently ingest transfers and derive player_team_periods.
     */
    public function syncTransfers(?string $onlyPlayerSlug = null): array
    {
        $path = $this->resolveFormattedPath('transfers.json');
        if (!$path) {
            return ['transfers' => 0, 'player_team_periods' => 0];
        }

        $today = now()->toDateString();
        $transfersCount = 0;
        $periodsCount = 0;

        foreach ($this->streamJsonArray($path) as $record) {
            $slug = $record['player_slug'] ?? null;
            if (empty($slug)) {
                $this->bumpSkipped('transfers');
                continue;
            }
            if ($onlyPlayerSlug && $slug !== $onlyPlayerSlug) {
                continue;
            }

            $player = Player::where('slug', $slug)->first();
            if (!$player) {
                $this->bumpSkipped('transfers');
                continue;
            }

            $rawTransfers = $record['transfers'] ?? [];
            if (empty($rawTransfers)) {
                continue;
            }

            // Sort chronologically so period derivation is deterministic
            usort($rawTransfers, fn ($a, $b) => strcmp((string) ($a['date'] ?? ''), (string) ($b['date'] ?? '')));

            DB::transaction(function () use ($rawTransfers, $player, $today, &$transfersCount, &$periodsCount) {
                $validTransfers = [];

                foreach ($rawTransfers as $t) {
                    $transferDate = $this->normalizeDate($t['date'] ?? null);
                    if ($transferDate && $transferDate > $today) {
                        $this->bumpSkipped('transfers');
                        continue;
                    }

                    $transferType = $this->mapTransferType($t['type'] ?? null);
                    $feeEur = $this->parseFeeEur($t['fee'] ?? null);

                    $fromSlug = strtolower(trim((string) ($t['from_slug'] ?? $t['from_team_id'] ?? '')));
                    $toSlug = strtolower(trim((string) ($t['to_slug'] ?? $t['to_team_id'] ?? '')));

                    $isFreeFrom = in_array($fromSlug, ['', 'without-team', 'free-agent', 'without_team', 'free_agent'], true);
                    $isFreeTo = in_array($toSlug, ['', 'without-team', 'free-agent', 'without_team', 'free_agent'], true);

                    $fromTeamId = $isFreeFrom ? null : Team::where('slug', $fromSlug)->value('id');
                    $toTeamId = $isFreeTo ? null : Team::where('slug', $toSlug)->value('id');

                    if ($transferType === TransferType::FREE || $isFreeFrom) {
                        $fromTeamId = null;
                    }

                    Transfer::updateOrCreate(
                        [
                            'player_id' => $player->id,
                            'transfer_date' => $transferDate,
                            'from_team_id' => $fromTeamId,
                            'to_team_id' => $toTeamId,
                            'transfer_type' => $transferType->value,
                        ],
                        [
                            'fee_eur' => $feeEur,
                        ]
                    );
                    $transfersCount++;

                    if ($toTeamId && $transferDate) {
                        $validTransfers[] = [
                            'team_id' => $toTeamId,
                            'date' => $transferDate,
                            'is_loan' => $transferType === TransferType::LOAN,
                        ];
                    }
                }

                // Derive player_team_periods from chronological transfers
                $total = count($validTransfers);
                foreach ($validTransfers as $idx => $vt) {
                    $nextDate = ($idx + 1 < $total) ? $validTransfers[$idx + 1]['date'] : null;
                    $isCurrent = $nextDate === null;

                    PlayerTeamPeriod::updateOrCreate(
                        [
                            'player_id' => $player->id,
                            'team_id' => $vt['team_id'],
                            'start_date' => $vt['date'],
                        ],
                        [
                            'end_date' => $nextDate,
                            'is_loan' => $vt['is_loan'],
                            'is_current' => $isCurrent,
                        ]
                    );
                    $periodsCount++;

                    if ($isCurrent) {
                        $player->update(['current_team_id' => $vt['team_id']]);
                    }
                }
            });
        }

        return [
            'transfers' => $transfersCount,
            'player_team_periods' => $periodsCount,
        ];
    }

    /**
     * Derive player_team_periods and manager_team_periods from squad memberships
     * recorded in formatted players.json and managers.json.
     */
    public function syncTeamPeriods(?string $onlyPlayerSlug = null): array
    {
        $playerPeriods = 0;
        $managerPeriods = 0;

        $playersPath = $this->resolveFormattedPath('players.json');
        if ($playersPath) {
            foreach ($this->streamJsonArray($playersPath) as $p) {
                $slug = $p['slug'] ?? null;
                if (!$slug || ($onlyPlayerSlug && $slug !== $onlyPlayerSlug)) {
                    continue;
                }
                if (empty($p['teams']) || !is_array($p['teams'])) {
                    continue;
                }

                $player = Player::where('slug', $slug)->first();
                if (!$player) {
                    continue;
                }

                foreach ($p['teams'] as $idx => $tm) {
                    $team = $this->findTeam($tm['team_id'] ?? null, $tm['team_slug'] ?? null);
                    $seasons = array_filter(array_map('intval', $tm['seasons'] ?? []));
                    if (!$team || empty($seasons)) {
                        continue;
                    }
                    $minYear = min($seasons);
                    $maxYear = max($seasons);
                    $startDate = sprintf('%04d-07-01', $minYear - 1);
                    $endDate = $idx === 0 ? null : sprintf('%04d-06-30', $maxYear);

                    PlayerTeamPeriod::updateOrCreate(
                        [
                            'player_id' => $player->id,
                            'team_id' => $team->id,
                            'start_date' => $startDate,
                        ],
                        [
                            'end_date' => $endDate,
                            'is_loan' => false,
                            'is_current' => $idx === 0,
                        ]
                    );
                    $playerPeriods++;
                }
            }
        }

        if (!$onlyPlayerSlug) {
            $managersPath = $this->resolveFormattedPath('managers.json');
            if ($managersPath) {
                foreach ($this->streamJsonArray($managersPath) as $m) {
                    $slug = $m['slug'] ?? null;
                    if (!$slug || empty($m['teams']) || !is_array($m['teams'])) {
                        continue;
                    }
                    $manager = Manager::where('slug', $slug)->first();
                    if (!$manager) {
                        continue;
                    }

                    foreach ($m['teams'] as $idx => $tm) {
                        $team = $this->findTeam($tm['team_id'] ?? null, $tm['team_slug'] ?? null);
                        $seasons = array_filter(array_map('intval', $tm['seasons'] ?? []));
                        if (!$team || empty($seasons)) {
                            continue;
                        }
                        $minYear = min($seasons);
                        $maxYear = max($seasons);
                        $startDate = sprintf('%04d-07-01', $minYear - 1);
                        $endDate = $idx === 0 ? null : sprintf('%04d-06-30', $maxYear);

                        ManagerTeamPeriod::updateOrCreate(
                            [
                                'manager_id' => $manager->id,
                                'team_id' => $team->id,
                                'start_date' => $startDate,
                            ],
                            [
                                'end_date' => $endDate,
                            ]
                        );
                        $managerPeriods++;
                    }
                }
            }
        }

        return [
            'player_team_periods' => $playerPeriods,
            'manager_team_periods' => $managerPeriods,
        ];
    }

    /**
     * Ingest formatted team honours into competition_seasons.winner_team_id.
     */
    public function syncTeamHonours(?string $onlyTeamSlug = null): int
    {
        $path = $this->resolveFormattedPath('team_honours.json');
        if (!$path) {
            return 0;
        }

        $count = 0;
        foreach ($this->streamJsonArray($path) as $record) {
            $teamSlug = $record['team_slug'] ?? null;
            if (empty($teamSlug)) {
                $this->bumpSkipped('honours');
                continue;
            }
            if ($onlyTeamSlug && $teamSlug !== $onlyTeamSlug) {
                continue;
            }

            $team = $this->findTeam($record['team_id'] ?? null, $teamSlug);
            if (!$team) {
                $this->bumpSkipped('honours');
                continue;
            }

            DB::transaction(function () use ($record, $team, &$count) {
                foreach ($record['honours'] ?? [] as $trophy) {
                    $trophyName = trim((string) ($trophy['name'] ?? ''));
                    if ($trophyName === '') {
                        continue;
                    }

                    $competition = Competition::whereRaw('LOWER(name) = ?', [strtolower($trophyName)])
                        ->orWhere('slug', strtolower(str_replace([' ', '-'], '_', $trophyName)))
                        ->first();

                    if (!$competition) {
                        $this->bumpSkipped('honours');
                        continue;
                    }

                    foreach ($trophy['seasons'] ?? [] as $seasonLabel) {
                        $seasonId = $this->resolveSeasonId($seasonLabel);
                        if (!$seasonId) {
                            $this->bumpSkipped('honours');
                            continue;
                        }

                        CompetitionSeason::updateOrCreate(
                            [
                                'competition_id' => $competition->id,
                                'season_id' => $seasonId,
                            ],
                            [
                                'winner_team_id' => $team->id,
                            ]
                        );
                        $count++;
                    }
                }
            });
        }

        return $count;
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────

    protected function resolveCountry(?string $code, ?string $name): ?Country
    {
        if (!empty($code)) {
            $country = Country::where('code', strtoupper($code))->first();
            if ($country) {
                return $country;
            }
        }
        if (!empty($name)) {
            return Country::where('name', $name)->first();
        }
        return null;
    }

    protected function findTeam($apiId, ?string $slug): ?Team
    {
        if (!empty($slug)) {
            $team = Team::where('slug', $slug)->first();
            if ($team) {
                return $team;
            }
        }
        if (!empty($apiId) && is_numeric($apiId)) {
            return Team::where('api_id', (int) $apiId)->first();
        }
        return null;
    }

    protected function resolveOrCreateSeasonByYear(int $endYear): Season
    {
        $season = Season::where('end_year', $endYear)->first();
        if ($season) {
            return $season;
        }

        return Season::firstOrCreate(
            ['name' => sprintf('%d/%02d', $endYear - 1, $endYear % 100)],
            ['start_year' => $endYear - 1, 'end_year' => $endYear]
        );
    }

    protected function resolveSeasonId($seasonValue): ?int
    {
        if ($seasonValue === null || $seasonValue === '') {
            return null;
        }
        $str = trim((string) $seasonValue);

        $existing = Season::where('name', $str)->first();
        if ($existing) {
            return $existing->id;
        }

        // Handle "2023-24", "2023/24", "2023-2024", "2024"
        if (preg_match('/^(\d{4})[\/-](\d{2,4})$/', $str, $m)) {
            $startYear = (int) $m[1];
            $endPart = $m[2];
            $endYear = strlen($endPart) === 2
                ? (int) (substr((string) $startYear, 0, 2) . $endPart)
                : (int) $endPart;
            if ($endYear < $startYear) {
                $endYear += 100;
            }
            return $this->resolveOrCreateSeasonByYear($endYear)->id;
        }

        if (preg_match('/^(\d{4})$/', $str, $m)) {
            return $this->resolveOrCreateSeasonByYear((int) $m[1])->id;
        }

        return null;
    }

    protected function normalizeDate(?string $raw): ?string
    {
        if (!$raw) {
            return null;
        }
        $s = trim($raw);
        if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $s)) {
            return $s;
        }
        try {
            if (preg_match('/^\d{1,2}\/\d{1,2}\/\d{4}$/', $s)) {
                return Carbon::createFromFormat('d/m/Y', $s)->format('Y-m-d');
            }
            return Carbon::parse($s)->format('Y-m-d');
        } catch (\Throwable) {
            return null;
        }
    }

    protected function mapCompetitionType(?string $raw): CompetitionType
    {
        return match (strtolower((string) $raw)) {
            'cup', 'domestic_cup' => CompetitionType::DOMESTIC_CUP,
            'continental', 'tournament' => CompetitionType::CONTINENTAL,
            'international', 'intercontinental', 'qualifiers' => CompetitionType::INTERCONTINENTAL,
            'playoffs' => CompetitionType::PLAYOFFS,
            'youth' => CompetitionType::YOUTH,
            default => CompetitionType::DOMESTIC_LEAGUE,
        };
    }

    protected function mapTransferType(?string $raw): TransferType
    {
        $lower = strtolower(trim((string) $raw));
        return match (true) {
            str_contains($lower, 'end of loan'), str_contains($lower, 'loan return') => TransferType::LOAN_RETURN,
            str_contains($lower, 'loan') => TransferType::LOAN,
            str_contains($lower, 'free') => TransferType::FREE,
            str_contains($lower, 'retir') => TransferType::RETIRED,
            str_contains($lower, 'releas') => TransferType::RELEASED,
            str_contains($lower, 'promot') => TransferType::PROMOTION,
            str_contains($lower, 'renew') => TransferType::CONTRACT_RENEWAL,
            default => TransferType::PERMANENT,
        };
    }

    protected function parseFeeEur(?string $raw): ?int
    {
        if (!$raw) {
            return null;
        }
        $clean = strtoupper(str_replace([',', '€', ' '], '', $raw));
        if (preg_match('/(\d+(?:\.\d+)?)M/', $clean, $m)) {
            return (int) round((float) $m[1] * 1_000_000);
        }
        if (preg_match('/(\d+(?:\.\d+)?)K/', $clean, $m)) {
            return (int) round((float) $m[1] * 1_000);
        }
        if (is_numeric($clean)) {
            return (int) round((float) $clean);
        }
        return null;
    }
}
