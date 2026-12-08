<?php

namespace Tests\Feature;

use App\Jobs\ExecuteScraperJob;
use App\Models\Core\Competition;
use App\Models\Core\CompetitionSeason;
use App\Models\Core\Continent;
use App\Models\Core\Country;
use App\Models\Core\Manager;
use App\Models\Core\ManagerTeamPeriod;
use App\Models\Core\Player;
use App\Models\Core\PlayerCareerSummary;
use App\Models\Core\PlayerSeasonStat;
use App\Models\Core\PlayerTeamPeriod;
use App\Models\Core\ScrapingJob;
use App\Models\Core\Standing;
use App\Models\Core\Team;
use App\Models\Core\Transfer;
use App\Services\Scraper\DataIngestionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class ScraperEndToEndTest extends TestCase
{
    use RefreshDatabase;

    protected string $sandboxDir;

    protected function setUp(): void
    {
        parent::setUp();

        $realFootballDb = realpath(base_path('../FootballDB'));
        $this->assertNotFalse($realFootballDb, 'Sibling FootballDB directory must exist for cross-system E2E test.');

        $this->sandboxDir = storage_path('framework/testing/e2e_footballdb_' . uniqid());
        File::makeDirectory($this->sandboxDir, 0755, true);

        // Copy only lightweight Python packages so real FootballDB/output is untouched
        foreach (['cli', 'formatters', 'scrapers'] as $dir) {
            File::copyDirectory($realFootballDb . DIRECTORY_SEPARATOR . $dir, $this->sandboxDir . DIRECTORY_SEPARATOR . $dir);
        }

        // Seed minimal raw scraped checkpoints covering all 6 FootballDB entity types
        $this->writeRaw('output/teams/premier_league/premier_league_2025.json', [
            [
                'id' => 1633,
                'slug' => 'manchester-city-fc',
                'name' => 'Manchester City',
                'country' => 'England',
                'country_code' => 'GB',
                'season' => 2025,
                'position' => 1,
                'played' => 38,
                'won' => 28,
                'drawn' => 7,
                'lost' => 3,
                'goals_for' => 96,
                'goals_against' => 34,
                'goal_difference' => 62,
                'points' => 91,
            ],
            [
                'id' => 2001,
                'slug' => 'borussia-dortmund',
                'name' => 'Borussia Dortmund',
                'country' => 'Germany',
                'country_code' => 'DE',
                'season' => 2025,
                'position' => 2,
                'played' => 34,
                'won' => 22,
                'drawn' => 6,
                'lost' => 6,
                'goals_for' => 75,
                'goals_against' => 35,
                'goal_difference' => 40,
                'points' => 72,
            ],
            [
                'id' => 3001,
                'slug' => 'norway',
                'name' => 'Norway',
                'country' => 'Norway',
                'country_code' => 'NO',
                'season' => 2025,
                'position' => 3,
                'played' => 8,
                'won' => 6,
                'drawn' => 1,
                'lost' => 1,
                'goals_for' => 20,
                'goals_against' => 6,
                'goal_difference' => 14,
                'points' => 19,
            ],
        ]);

        $this->writeRaw('output/squads/premier_league/manchester-city-fc/manchester-city-fc_2025.json', [
            'team_slug' => 'manchester-city-fc',
            'team_id' => 1633,
            'season' => 2025,
            'players' => [
                [
                    'id' => '326208',
                    'slug' => 'e-haaland-326208',
                    'name' => 'Erling Haaland',
                    'position' => 'Striker',
                    'position_id' => 4,
                    'preferred_foot' => 'Left',
                    'birth_date' => '21/07/2000',
                    'nationality' => 'Norway',
                ],
            ],
            'managers' => [
                [
                    'id' => '999',
                    'slug' => 'p-guardiola',
                    'name' => 'Pep Guardiola',
                    'role' => 'Head Coach',
                    'nationality' => 'Spain',
                ],
            ],
        ]);

        $this->writeRaw('output/careers/e-haaland-326208.json', [
            'player_id' => '326208',
            'player_slug' => 'e-haaland-326208',
            'bio' => [
                'full_name' => 'Erling Haaland',
                'date_of_birth' => '2000-07-21',
                'height_cm' => 194,
                'weight_kg' => 88,
                'nationality' => 'Norway',
                'country_code' => 'NO',
                'preferred_foot' => 2,
                'position' => 'Striker',
                'position_id' => 4,
                'sub_position' => 'ST',
                'rating' => 94,
                'market_value_mil_eur' => 180.0,
            ],
            'market_value_mil_eur' => 180.0,
            'career' => [
                [
                    'season' => '2024/25',
                    'club_slug' => 'manchester-city-fc',
                    'competition_slug' => 'premier_league',
                    'appearances' => 35,
                    'goals' => 30,
                    'assists' => 5,
                ],
            ],
            'career_summary' => [
                [
                    'team_slug' => 'manchester-city-fc',
                    'appearances' => 100,
                    'goals' => 90,
                    'assists' => 15,
                ],
            ],
            'national_career' => [
                [
                    'season' => '2024',
                    'club_slug' => 'norway',
                    'appearances' => 8,
                    'goals' => 7,
                    'assists' => 1,
                ],
            ],
        ]);

        $this->writeRaw('output/transfers/players/e-haaland-326208.json', [
            'player_slug' => 'e-haaland-326208',
            'transfers' => [
                [
                    'date' => '01/07/2022',
                    'from_team' => 'Borussia Dortmund',
                    'from_slug' => 'borussia-dortmund',
                    'to_team' => 'Manchester City',
                    'to_slug' => 'manchester-city-fc',
                    'fee' => '60M €',
                    'type' => 'Transfer',
                ],
            ],
        ]);

        $this->writeRaw('output/competitions_details/premier_league.json', [
            'competition_slug' => 'premier_league',
            'competition_key' => 'premier_league',
            'competition_id' => 10,
            'country_code' => 'GB',
            'name' => 'Premier League',
            'type' => 'league',
            'tier' => 1,
        ]);

        $this->writeRaw('output/team_honours/manchester-city-fc.json', [
            'team_slug' => 'manchester-city-fc',
            'team_id' => 1633,
            'country_code' => 'GB',
            'honours' => [
                [
                    'name' => 'Premier League',
                    'count' => 10,
                    'seasons' => ['2023-24'],
                ],
            ],
        ]);

        config([
            'scraper.project_path' => $this->sandboxDir,
            'scraper.allow_legacy_fallback' => false,
            'broadcasting.default' => 'null',
        ]);
    }

    protected function tearDown(): void
    {
        if (File::isDirectory($this->sandboxDir)) {
            File::deleteDirectory($this->sandboxDir);
        }
        parent::tearDown();
    }

    protected function writeRaw(string $relativePath, array $payload): void
    {
        $fullPath = $this->sandboxDir . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $relativePath);
        File::makeDirectory(dirname($fullPath), 0755, true, true);
        File::put($fullPath, json_encode($payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
    }

    #[Test]
    public function it_runs_real_python_cli_formatter_and_ingests_all_core_tables_idempotently()
    {
        $continent = Continent::create(['name' => 'Europe', 'code' => 'EU']);
        Country::create(['name' => 'England', 'code' => 'GB', 'continent_id' => $continent->id]);
        Country::create(['name' => 'Germany', 'code' => 'DE', 'continent_id' => $continent->id]);
        Country::create(['name' => 'Norway', 'code' => 'NO', 'continent_id' => $continent->id]);
        Country::create(['name' => 'Spain', 'code' => 'ES', 'continent_id' => $continent->id]);

        // Run #1: Real ExecuteScraperJob -> python -m cli.runner --mode format --target all --json-events -> DataIngestionService
        $job1 = ScrapingJob::create([
            'job_uuid' => (string) Str::uuid(),
            'mode' => 'format',
            'target_type' => 'all',
            'auto_format' => true,
            'auto_sync' => true,
            'status' => 'pending',
            'progress' => 0,
            'stage' => 'queued',
        ]);

        (new ExecuteScraperJob($job1->id))->handle(app(DataIngestionService::class));

        $job1->refresh();
        $this->assertEquals('completed', $job1->status, "Job failed: {$job1->error_message}");
        $this->assertEquals(100, $job1->progress);
        $this->assertNull($job1->process_pid);
        $this->assertStringContainsString('__JSON_EVENT__', (string) $job1->log_output);
        $this->assertIsArray($job1->sync_summary);

        // Verify all 11 core tables populated from real Python FormatterPipeline output
        $this->assertGreaterThanOrEqual(1, Competition::count());
        $this->assertEquals(3, Team::count());
        $this->assertEquals(1, Player::count());
        $this->assertEquals(1, Manager::count());
        $this->assertEquals(3, Standing::count());
        $this->assertEquals(2, PlayerSeasonStat::count());
        $this->assertEquals(1, PlayerCareerSummary::count());
        $this->assertEquals(1, Transfer::count());
        $this->assertGreaterThanOrEqual(1, PlayerTeamPeriod::count());
        $this->assertEquals(1, ManagerTeamPeriod::count());
        $this->assertGreaterThanOrEqual(2, CompetitionSeason::whereNotNull('winner_team_id')->count());

        // Verify enriched career bio fields made it from output/careers -> players.json -> PostgreSQL
        $haaland = Player::where('slug', 'e-haaland-326208')->firstOrFail();
        $this->assertEquals(194, $haaland->height_cm);
        $this->assertEquals(88, $haaland->weight_kg);
        $this->assertEquals(94, $haaland->rating);
        $this->assertEquals(180.0, (float) $haaland->market_value);

        $snapshot = [
            'competitions' => Competition::count(),
            'teams' => Team::count(),
            'players' => Player::count(),
            'managers' => Manager::count(),
            'standings' => Standing::count(),
            'season_stats' => PlayerSeasonStat::count(),
            'summaries' => PlayerCareerSummary::count(),
            'transfers' => Transfer::count(),
            'player_periods' => PlayerTeamPeriod::count(),
            'manager_periods' => ManagerTeamPeriod::count(),
            'comp_seasons' => CompetitionSeason::count(),
        ];

        // Run #2: Re-running the full E2E job must be 100% idempotent
        $job2 = ScrapingJob::create([
            'job_uuid' => (string) Str::uuid(),
            'mode' => 'format',
            'target_type' => 'all',
            'auto_format' => true,
            'auto_sync' => true,
            'status' => 'pending',
            'progress' => 0,
            'stage' => 'queued',
        ]);

        (new ExecuteScraperJob($job2->id))->handle(app(DataIngestionService::class));

        $job2->refresh();
        $this->assertEquals('completed', $job2->status);
        $this->assertEquals($snapshot, [
            'competitions' => Competition::count(),
            'teams' => Team::count(),
            'players' => Player::count(),
            'managers' => Manager::count(),
            'standings' => Standing::count(),
            'season_stats' => PlayerSeasonStat::count(),
            'summaries' => PlayerCareerSummary::count(),
            'transfers' => Transfer::count(),
            'player_periods' => PlayerTeamPeriod::count(),
            'manager_periods' => ManagerTeamPeriod::count(),
            'comp_seasons' => CompetitionSeason::count(),
        ]);
    }
}
