<?php

use App\Enums\Core\PlayerPosition;
use App\Enums\Core\PlayerPreferredFoot;
use App\Models\Core\Competition;
use App\Models\Core\Player;
use App\Models\Core\Team;
use App\Services\DataHealth\EntityHealthCalculator;
use Carbon\Carbon;

uses(Tests\TestCase::class);

it('computes full competition health score and up_to_date status', function () {
    $calc = new EntityHealthCalculator();
    $comp = new Competition([
        'name' => 'Premier League',
        'img_src' => 'https://example.com/pl.png',
        'slug' => 'premier-league',
        'country_id' => 1,
        'tier' => 1,
    ]);
    $comp->updated_at = Carbon::now()->subDay();
    $comp->seasons_count = 6;
    $comp->min_season_year = 2020;
    $comp->max_season_year = 2026;
    $comp->teams_count = 20;
    $comp->has_current_standings = 1;

    $result = $calc->competitionHealth($comp);

    expect($result['health_score'])->toBe(100)
        ->and($result['health_status'])->toBe(EntityHealthCalculator::STATUS_UP_TO_DATE)
        ->and($result['seasons_count'])->toBe(6)
        ->and($result['min_season_year'])->toBe(2020)
        ->and($result['max_season_year'])->toBe(2026)
        ->and($result['teams_count'])->toBe(20)
        ->and($result['has_current_standings'])->toBeTrue();
});

it('marks competition as missing when zero seasons and zero teams', function () {
    $calc = new EntityHealthCalculator();
    $comp = new Competition(['name' => 'Empty League']);
    $comp->updated_at = Carbon::now();
    $comp->seasons_count = 0;
    $comp->teams_count = 0;
    $comp->has_current_standings = 0;

    $result = $calc->competitionHealth($comp);

    expect($result['health_score'])->toBe(0)
        ->and($result['health_status'])->toBe(EntityHealthCalculator::STATUS_MISSING)
        ->and($result['seasons_count'])->toBe(0);
});

it('computes team health score with squad, manager, and standings coverage', function () {
    $calc = new EntityHealthCalculator();
    $team = new Team([
        'name' => 'Arsenal',
        'img_src' => 'https://example.com/ars.png',
        'slug' => 'arsenal',
        'country_id' => 1,
        'current_competition_id' => 1,
    ]);
    $team->updated_at = Carbon::now()->subDays(15);
    $team->squad_count = 15;
    $team->managers_count = 1;
    $team->standings_seasons_count = 5;

    $result = $calc->teamHealth($team);

    expect($result['health_score'])->toBe(100)
        ->and($result['health_status'])->toBe(EntityHealthCalculator::STATUS_NEEDS_REFRESH)
        ->and($result['squad_count'])->toBe(15)
        ->and($result['has_manager'])->toBeTrue()
        ->and($result['standings_seasons_count'])->toBe(5);
});

it('computes reduced player health score when career history is missing', function () {
    $calc = new EntityHealthCalculator();
    $player = new Player([
        'name' => 'Bukayo Saka',
        'img_src' => 'https://example.com/saka.png',
        'date_of_birth' => '2001-09-05',
        'position' => PlayerPosition::FORWARD,
        'country_id' => 1,
        'height_cm' => 178,
        'weight_kg' => 72,
        'preferred_foot' => PlayerPreferredFoot::LEFT,
        'rating' => 88,
        'market_value' => 140000000,
    ]);
    $player->updated_at = Carbon::now()->subDays(45);
    $player->career_seasons_count = 0;
    $player->career_summaries_count = 0;
    $player->team_periods_count = 0;
    $player->transfers_count = 0;

    $result = $calc->playerHealth($player);

    expect($result['health_score'])->toBe(60)
        ->and($result['health_status'])->toBe(EntityHealthCalculator::STATUS_STALE)
        ->and($result['career_seasons_count'])->toBe(0);
});
