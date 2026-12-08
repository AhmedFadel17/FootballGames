<?php

namespace Tests\Feature;

use App\Enums\Core\PlayerPosition;
use App\Enums\Core\PlayerPreferredFoot;
use App\Enums\Core\PlayerSubPosition;
use App\Models\Core\Continent;
use App\Models\Core\Country;
use App\Models\Core\Player;
use App\Models\Core\Team;
use App\Services\Scraper\DataIngestionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class DataIngestionTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function it_ingests_teams_correctly()
    {
        $continent = Continent::create(['name' => 'Europe', 'code' => 'EU']);
        Country::create(['name' => 'England', 'code' => 'GB', 'continent_id' => $continent->id]);

        Storage::fake('public');
        $teamsJson = json_encode([
            [
                'id' => 1633,
                'slug' => 'manchester-city-fc',
                'name' => 'Manchester City',
                'country' => 'England',
                'country_code' => 'GB',
                'image_url' => 'https://cdn.example.com/city.png',
            ]
        ]);
        Storage::disk('public')->put('data/teams.json', $teamsJson);

        $service = new DataIngestionService();
        $count = $service->syncTeams();

        $this->assertEquals(1, $count);
        $this->assertDatabaseHas('teams', [
            'slug' => 'manchester-city-fc',
            'name' => 'Manchester City',
            'api_id' => 1633,
        ]);
    }

    #[Test]
    public function it_ingests_players_with_normalized_enums_and_no_data_loss()
    {
        $continent = Continent::firstOrCreate(['name' => 'Europe', 'code' => 'EU']);
        Country::create(['name' => 'Norway', 'code' => 'NO', 'continent_id' => $continent->id]);

        Storage::fake('public');
        $playersJson = json_encode([
            [
                'id' => '326208',
                'slug' => 'e-haaland-326208',
                'name' => 'Erling Haaland',
                'position_id' => 4, // Forward
                'sub_position' => 'ST',
                'preferred_foot' => 2, // Left
                'date_of_birth' => '2000-07-21',
                'country_code' => 'NO',
                'height_cm' => 194,
                'weight_kg' => 88,
                'rating' => 94,
            ]
        ]);
        Storage::disk('public')->put('data/players.json', $playersJson);

        $service = new DataIngestionService();
        $count = $service->syncPlayers();

        $this->assertEquals(1, $count);
        $player = Player::where('slug', 'e-haaland-326208')->first();
        $this->assertNotNull($player);
        $this->assertEquals(PlayerPosition::FORWARD, $player->position);
        $this->assertEquals(PlayerSubPosition::ST, $player->sub_position);
        $this->assertEquals('ST', $player->sub_position?->code());
        $this->assertEquals(PlayerPreferredFoot::LEFT, $player->preferred_foot);
        $this->assertEquals('2000-07-21', $player->date_of_birth->format('Y-m-d'));
        $this->assertEquals(94, $player->rating);
    }
}
