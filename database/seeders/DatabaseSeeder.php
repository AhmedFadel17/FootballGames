<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
                // ContinentSeeder::class,
                // CountriesTableSeeder::class,
                // CompetitionsSeeder::class,
                // SeasonSeeder::class,
                // TeamSeeder::class,
                // StandingsSeeder::class,
            UpdateTeamsSeeder::class,
            OAuthClientSeeder::class,
            // PlayersSeeder::class,
            // ManagersSeeder::class,
            // TransfersSeeder::class,
            // PlayerCareersSeeder::class,
            // GameTypesTableSeeder::class,
            // GamesTableSeeder::class,
            // AdminSeeder::class
        ]);
    }
}
