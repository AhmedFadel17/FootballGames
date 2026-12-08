<?php

namespace Tests\Feature;

use App\Enums\Core\PlayerPosition;
use App\Enums\Core\PlayerPreferredFoot;
use App\Enums\Core\PlayerSubPosition;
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
use App\Models\Core\Standing;
use App\Models\Core\Team;
use App\Models\Core\Transfer;
use App\Services\Scraper\DataIngestionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class DataIngestionTest extends TestCase
{
    use RefreshDatabase;

    protected string $tempScraperDir;

    protected function setUp(): void
    {
        parent::setUp();
        $this->tempScraperDir = storage_path('framework/testing/scraper_fixture_' . uniqid());
        File::makeDirectory($this->tempScraperDir . '/output/formatted', 0755, true);
        config([
            'scraper.project_path' => $this->tempScraperDir,
            'scraper.allow_legacy_fallback' => false,
        ]);
    }

    protected function tearDown(): void
    {
        if (File::isDirectory($this->tempScraperDir)) {
            File::deleteDirectory($this->tempScraperDir);
        }
        parent::tearDown();
    }

    protected function writeFormatted(string $filename, array $payload): void
    {
        File::put(
            $this->tempScraperDir . '/output/formatted/' . $filename,
            json_encode($payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)
        );
    }

    #[Test]
    public function it_prioritizes_fresh_scraper_output_over_stale_public_storage_files()
    {
        $continent = Continent::create(['name' => 'Europe', 'code' => 'EU']);
        Country::create(['name' => 'England', 'code' => 'GB', 'continent_id' => $continent->id]);

        Storage::fake('public');
        Storage::disk('public')->put('data/teams.json', json_encode([
            [
                'id' => 1633,
                'slug' => 'manchester-city-fc',
                'name' => 'STALE OLD NAME',
                'country_code' => 'GB',
            ],
        ]));

        // Write fresh scraper output
        $this->writeFormatted('teams.json', [
            [
                'id' => 1633,
                'slug' => 'manchester-city-fc',
                'name' => 'Manchester City Fresh',
                'country_code' => 'GB',
                'image_url' => 'https://cdn.example.com/city.png',
            ],
        ]);

        config(['scraper.allow_legacy_fallback' => true]);

        $service = new DataIngestionService();
        $count = $service->syncTeams();

        $this->assertEquals(1, $count);
        $this->assertDatabaseHas('teams', [
            'slug' => 'manchester-city-fc',
            'name' => 'Manchester City Fresh',
            'api_id' => 1633,
        ]);
    }

    #[Test]
    public function it_ingests_players_and_managers_with_normalized_enums_and_no_dropped_attributes()
    {
        $continent = Continent::firstOrCreate(['code' => 'EU'], ['name' => 'Europe']);
        $norway = Country::create(['name' => 'Norway', 'code' => 'NO', 'continent_id' => $continent->id]);
        $spain = Country::create(['name' => 'Spain', 'code' => 'ES', 'continent_id' => $continent->id]);

        $this->writeFormatted('players.json', [
            [
                'id' => '326208',
                'slug' => 'e-haaland-326208',
                'name' => 'Erling Haaland',
                'position_id' => 4,
                'sub_position' => 'ST',
                'preferred_foot' => 2,
                'date_of_birth' => '2000-07-21',
                'country_code' => 'NO',
                'height_cm' => 194,
                'weight_kg' => 88,
                'rating' => 94,
                'market_value' => 180.0,
            ],
        ]);

        $this->writeFormatted('managers.json', [
            [
                'id' => '999',
                'slug' => 'p-guardiola',
                'name' => 'Pep Guardiola',
                'nationality' => 'Spain',
                'country_code' => 'ES',
                'image_url' => 'https://cdn.example.com/pep.png',
            ],
        ]);

        $service = new DataIngestionService();
        $this->assertEquals(1, $service->syncPlayers());
        $this->assertEquals(1, $service->syncManagers());

        $player = Player::where('slug', 'e-haaland-326208')->first();
        $this->assertNotNull($player);
        $this->assertEquals(PlayerPosition::FORWARD, $player->position);
        $this->assertEquals(PlayerSubPosition::ST, $player->sub_position);
        $this->assertEquals(PlayerPreferredFoot::LEFT, $player->preferred_foot);
        $this->assertEquals($norway->id, $player->country_id);
        $this->assertEquals('2000-07-21', $player->date_of_birth->format('Y-m-d'));
        $this->assertEquals(94, $player->rating);

        $manager = Manager::where('slug', 'p-guardiola')->first();
        $this->assertNotNull($manager);
        $this->assertEquals($spain->id, $manager->country_id);
        $this->assertEquals(999, $manager->api_id);
    }

    #[Test]
    public function it_ingests_full_ecosystem_tables_idempotently_across_repeated_runs()
    {
        $continent = Continent::firstOrCreate(['code' => 'EU'], ['name' => 'Europe']);
        Country::create(['name' => 'England', 'code' => 'GB', 'continent_id' => $continent->id]);
        Country::create(['name' => 'Germany', 'code' => 'DE', 'continent_id' => $continent->id]);
        Country::create(['name' => 'Norway', 'code' => 'NO', 'continent_id' => $continent->id]);
        Country::create(['name' => 'Spain', 'code' => 'ES', 'continent_id' => $continent->id]);

        $this->writeFormatted('competitions.json', [
            ['key' => 'premier_league', 'slug' => 'premier_league', 'name' => 'Premier League', 'api_id' => 10, 'country_code' => 'GB', 'type' => 'league', 'tier' => 1],
        ]);
        $this->writeFormatted('teams.json', [
            ['id' => 1633, 'slug' => 'manchester-city-fc', 'name' => 'Manchester City', 'country_code' => 'GB'],
            ['id' => 2001, 'slug' => 'borussia-dortmund', 'name' => 'Borussia Dortmund', 'country_code' => 'DE'],
            ['id' => 3001, 'slug' => 'norway', 'name' => 'Norway', 'country_code' => 'NO'],
        ]);
        $this->writeFormatted('players.json', [
            [
                'id' => 326208,
                'slug' => 'e-haaland-326208',
                'name' => 'Erling Haaland',
                'position_id' => 4,
                'sub_position' => 'ST',
                'preferred_foot' => 2,
                'date_of_birth' => '2000-07-21',
                'country_code' => 'NO',
                'rating' => 94,
                'teams' => [['team_id' => 1633, 'team_slug' => 'manchester-city-fc', 'seasons' => [2025, 2024]]],
            ],
        ]);
        $this->writeFormatted('managers.json', [
            [
                'id' => 999,
                'slug' => 'p-guardiola',
                'name' => 'Pep Guardiola',
                'country_code' => 'ES',
                'teams' => [['team_id' => 1633, 'team_slug' => 'manchester-city-fc', 'seasons' => [2025, 2024]]],
            ],
        ]);
        $this->writeFormatted('standings.json', [
            [
                'competition_slug' => 'premier_league',
                'competition_id' => 10,
                'season' => 2025,
                'standings' => [
                    ['id' => 1633, 'slug' => 'manchester-city-fc', 'position' => 1, 'played' => 38, 'won' => 28, 'drawn' => 7, 'lost' => 3, 'goals_for' => 96, 'goals_against' => 34, 'goal_difference' => 62, 'points' => 91],
                ],
            ],
        ]);
        $this->writeFormatted('careers.json', [
            [
                'player_slug' => 'e-haaland-326208',
                'career' => [
                    ['season' => '2024/25', 'club_slug' => 'manchester-city-fc', 'competition_slug' => 'premier_league', 'appearances' => 35, 'goals' => 30, 'assists' => 5],
                ],
                'national_career' => [
                    ['season' => '2024', 'club_slug' => 'norway', 'appearances' => 8, 'goals' => 7, 'assists' => 1],
                ],
                'career_summary' => [
                    ['team_slug' => 'manchester-city-fc', 'appearances' => 100, 'goals' => 90, 'assists' => 15],
                ],
            ],
        ]);
        $this->writeFormatted('transfers.json', [
            [
                'player_slug' => 'e-haaland-326208',
                'transfers' => [
                    ['date' => '2022-07-01', 'from_slug' => 'borussia-dortmund', 'to_slug' => 'manchester-city-fc', 'fee' => '60M €', 'type' => 'Transfer'],
                ],
            ],
        ]);
        $this->writeFormatted('team_honours.json', [
            [
                'team_slug' => 'manchester-city-fc',
                'team_id' => 1633,
                'honours' => [
                    ['name' => 'Premier League', 'count' => 10, 'seasons' => ['2023-24']],
                ],
            ],
        ]);

        $service = new DataIngestionService();
        $first = $service->syncAll();

        $this->assertEquals(1, $first['competitions']);
        $this->assertEquals(3, $first['teams']);
        $this->assertEquals(1, $first['players']);
        $this->assertEquals(1, $first['managers']);
        $this->assertEquals(1, $first['standings']);
        $this->assertEquals(2, $first['player_season_stats']);
        $this->assertEquals(1, $first['player_career_summaries']);
        $this->assertEquals(1, $first['transfers']);
        $this->assertGreaterThanOrEqual(1, $first['player_team_periods']);
        $this->assertEquals(1, $first['manager_team_periods']);
        $this->assertEquals(1, $first['honours']);

        $countsAfterFirst = [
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

        // Second run must be 100% idempotent
        $service->syncAll();

        $this->assertEquals($countsAfterFirst, [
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

        // Verify current_team_id & transfer fee EUR
        $city = Team::where('slug', 'manchester-city-fc')->first();
        $haaland = Player::where('slug', 'e-haaland-326208')->first();
        $this->assertEquals($city->id, $haaland->current_team_id);
        $this->assertDatabaseHas('transfers', [
            'player_id' => $haaland->id,
            'to_team_id' => $city->id,
            'fee_eur' => 60000000,
        ]);
    }
}
