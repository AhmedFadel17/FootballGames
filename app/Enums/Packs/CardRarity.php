<?php


namespace App\Enums\Packs;

enum CardRarity: int
{
    case BASE = 1;
    case ICON = 2;
    case HERO = 3;
    case SPECIAL = 4;

    public function label(): string
    {
        return match ($this) {
            self::BASE => 'Base',
            self::ICON => 'Icon',
            self::HERO => 'Hero',
            self::SPECIAL => 'Special',
        };
    }
}