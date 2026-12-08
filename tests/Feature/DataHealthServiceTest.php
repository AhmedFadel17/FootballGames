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

