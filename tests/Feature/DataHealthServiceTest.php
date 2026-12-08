<?php

use App\Models\Core\Competition;
use App\Models\Core\Player;
use App\Models\Core\Team;
use App\Services\DataHealth\DataHealthService;

test('data health service calculates global summary accurately', function () {
    $service = new DataHealthService();
    $summary = $service->getGlobalSummary();

    expect($summary)->toHaveKeys([
        'overall_health_score',
        'competitions',
        'teams',
        'players',
        'standings_total',
        'timestamp',
    ])
    ->and($summary['overall_health_score'])->toBeGreaterThanOrEqual(0)
    ->and($summary['overall_health_score'])->toBeLessThanOrEqual(100);
});

test('data health service returns competitions breakdown with freshness status', function () {
    $service = new DataHealthService();
    $breakdown = $service->getCompetitionsBreakdown();

    expect($breakdown)->toBeArray();
    if (count($breakdown) > 0) {
        $first = $breakdown[0];
        expect($first)->toHaveKeys([
            'id',
            'name',
            'slug',
            'country',
            'teams_count',
            'players_count',
            'standings_count',
            'status',
        ])
        ->and(['up_to_date', 'needs_refresh', 'stale', 'missing'])->toContain($first['status']);
    }
});

test('data health trigger-update dispatches valid runner combinations and rejects unsupported ones', function () {
    \Illuminate\Support\Facades\Queue::fake();

    $admin = \App\Models\User::factory()->create(['role' => 'admin']);
    \Laravel\Sanctum\Sanctum::actingAs($admin, ['access']);

    $continent = \App\Models\Core\Continent::firstOrCreate(['code' => 'EU'], ['name' => 'Europe']);
    $country = \App\Models\Core\Country::firstOrCreate(
        ['code' => 'GB'],
        ['name' => 'England', 'continent_id' => $continent->id]
    );
    $comp = Competition::firstOrCreate(
        ['slug' => 'premier_league'],
        ['name' => 'Premier League', 'country_id' => $country->id, 'type' => \App\Enums\Core\CompetitionType::DOMESTIC_LEAGUE]
    );
    $team = Team::firstOrCreate(
        ['slug' => 'manchester-city-fc'],
        ['name' => 'Manchester City', 'country_id' => $country->id, 'current_competition_id' => $comp->id]
    );
    $player = Player::firstOrCreate(
        ['slug' => 'e-haaland-326208'],
        [
            'name' => 'Erling Haaland',
            'fullname' => 'Erling Haaland',
            'position' => \App\Enums\Core\PlayerPosition::FORWARD,
            'country_id' => $country->id,
        ]
    );

    // Competition standings -> specific standings with competition key
    $this->postJson('/api/v1/data-health/trigger-update', [
        'entity_type' => 'competition',
        'entity_id' => $comp->id,
        'target_data' => 'standings',
        'season_year' => 2025,
    ])->assertStatus(202)
      ->assertJsonPath('job.mode', 'specific')
      ->assertJsonPath('job.target_type', 'standings')
      ->assertJsonPath('job.competition', 'premier_league');

    // Competition squad -> bulk team
    $this->postJson('/api/v1/data-health/trigger-update', [
        'entity_type' => 'competition',
        'entity_id' => $comp->id,
        'target_data' => 'squad',
    ])->assertStatus(202)
      ->assertJsonPath('job.mode', 'bulk')
      ->assertJsonPath('job.target_type', 'team');

    // Team honours -> specific team_honours
    $this->postJson('/api/v1/data-health/trigger-update', [
        'entity_type' => 'team',
        'entity_id' => $team->id,
        'target_data' => 'honours',
    ])->assertStatus(202)
      ->assertJsonPath('job.mode', 'specific')
      ->assertJsonPath('job.target_type', 'team_honours')
      ->assertJsonPath('job.target_identifier', 'manchester-city-fc');

    // Player transfers -> specific transfers
    $this->postJson('/api/v1/data-health/trigger-update', [
        'entity_type' => 'player',
        'entity_id' => $player->id,
        'target_data' => 'transfers',
    ])->assertStatus(202)
      ->assertJsonPath('job.mode', 'specific')
      ->assertJsonPath('job.target_type', 'transfers')
      ->assertJsonPath('job.target_identifier', 'e-haaland-326208');

    // Unsupported combination: competition + stats -> 422
    $this->postJson('/api/v1/data-health/trigger-update', [
        'entity_type' => 'competition',
        'entity_id' => $comp->id,
        'target_data' => 'stats',
    ])->assertStatus(422);

    // Unsupported combination: player + standings -> 422
    $this->postJson('/api/v1/data-health/trigger-update', [
        'entity_type' => 'player',
        'entity_id' => $player->id,
        'target_data' => 'standings',
    ])->assertStatus(422);

    // Multi-year competition standings range -> bulk standings
    $this->postJson('/api/v1/data-health/trigger-update', [
        'entity_type' => 'competition',
        'entity_id' => $comp->id,
        'target_data' => 'standings',
        'start_year' => 2020,
        'end_year' => 2026,
        'auto_sync' => false,
    ])->assertStatus(202)
      ->assertJsonPath('job.mode', 'bulk')
      ->assertJsonPath('job.target_type', 'standings')
      ->assertJsonPath('job.competition', 'premier_league');

    // Invalid year range (end_year < start_year) -> 422
    $this->postJson('/api/v1/data-health/trigger-update', [
        'entity_type' => 'competition',
        'entity_id' => $comp->id,
        'target_data' => 'standings',
        'start_year' => 2026,
        'end_year' => 2020,
    ])->assertStatus(422);
});

test('core entity list endpoints include health metrics and support health_status filtering', function () {
    $admin = \App\Models\User::factory()->create(['role' => 'admin']);
    \Laravel\Sanctum\Sanctum::actingAs($admin, ['access']);

    $continent = \App\Models\Core\Continent::firstOrCreate(['code' => 'EU'], ['name' => 'Europe']);
    $country = \App\Models\Core\Country::firstOrCreate(
        ['code' => 'GB'],
        ['name' => 'England', 'continent_id' => $continent->id]
    );
    $comp = Competition::firstOrCreate(
        ['slug' => 'test_health_league'],
        ['name' => 'Test Health League', 'country_id' => $country->id, 'type' => \App\Enums\Core\CompetitionType::DOMESTIC_LEAGUE]
    );
    $team = Team::firstOrCreate(
        ['slug' => 'test-health-fc'],
        ['name' => 'Test Health FC', 'country_id' => $country->id, 'current_competition_id' => $comp->id]
    );
    Player::firstOrCreate(
        ['slug' => 'test-health-player'],
        [
            'name' => 'Test Health Player',
            'fullname' => 'Test Health Player',
            'position' => \App\Enums\Core\PlayerPosition::MIDFIELDER,
            'country_id' => $country->id,
            'current_team_id' => $team->id,
        ]
    );

    // Competitions response includes health + coverage fields
    $compRes = $this->getJson('/api/v1/competitions?per_page=10')->assertOk();
    $firstComp = $compRes->json('data.items.0');
    expect($firstComp)->toHaveKeys([
        'health_score',
        'health_status',
        'seasons_count',
        'min_season_year',
        'max_season_year',
        'teams_count',
        'has_current_standings',
    ]);

    // Filtering competitions by health_status works
    $this->getJson('/api/v1/competitions?health_status=up_to_date')->assertOk();
    $this->getJson('/api/v1/competitions?health_status=invalid_status')->assertStatus(422);

    // Teams response includes health + coverage fields
    $teamRes = $this->getJson('/api/v1/teams?per_page=10')->assertOk();
    $firstTeam = $teamRes->json('data.items.0');
    expect($firstTeam)->toHaveKeys([
        'health_score',
        'health_status',
        'squad_count',
        'has_manager',
        'standings_seasons_count',
    ]);

    // Players response includes health + coverage fields
    $playerRes = $this->getJson('/api/v1/players?per_page=10')->assertOk();
    $firstPlayer = $playerRes->json('data.items.0');
    expect($firstPlayer)->toHaveKeys([
        'health_score',
        'health_status',
        'career_seasons_count',
        'transfers_count',
    ]);
});

