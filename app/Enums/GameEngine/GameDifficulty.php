<?php

namespace App\Enums\GameEngine;

use App\Models\Core\Continent;
use App\Models\Core\Country;
use App\Models\Core\Manager;
use App\Models\Core\Player;
use App\Models\Core\Team;

enum GameDifficulty: int
{
    case BEGINNER = 1;
    case AMATEUR = 2;
    case PRO = 3;
    case WORLD_CLASS = 4;
    case LEGENDARY = 5;

    public function label(): string
    {
        return match ($this) {
            self::BEGINNER => 'Beginner',
            self::AMATEUR => 'Amateur',
            self::PRO => 'Pro',
            self::WORLD_CLASS => 'World Class',
            self::LEGENDARY => 'Legendary',
        };
    }

    public function minPopularity(string $class): int
    {
        return match ($this) {
            self::BEGINNER => match ($class) {
                    Player::class => 95,
                    Team::class => 95,
                    Country::class => 95,
                    Manager::class => 95,
                    Continent::class => 95,
                    default => 95,
                },
            self::AMATEUR => match ($class) {
                    Player::class => 90,
                    Team::class => 90,
                    Country::class => 90,
                    Manager::class => 90,
                    Continent::class => 90,
                    default => 90,
                },
            self::PRO => match ($class) {
                    Player::class => 85,
                    Team::class => 85,
                    Country::class => 75,
                    Manager::class => 85,
                    Continent::class => 70,
                    default => 70,
                },
            self::WORLD_CLASS => match ($class) {
                    Player::class => 75,
                    Team::class => 70,
                    Country::class => 60,
                    Manager::class => 75,
                    Continent::class => 40,
                    default => 40,
                },
            self::LEGENDARY => match ($class) {
                    Player::class => 70,
                    Team::class => 60,
                    Country::class => 50,
                    Manager::class => 60,
                    Continent::class => 30,
                    default => 30,
                },
        };
    }

    public function multiplier(): float
    {
        return match ($this) {
            self::BEGINNER => 1.0,
            self::AMATEUR => 1.25,
            self::PRO => 1.5,
            self::WORLD_CLASS => 2.0,
            self::LEGENDARY => 2.5,
        };
    }

}
