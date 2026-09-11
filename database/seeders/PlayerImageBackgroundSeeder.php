<?php

namespace Database\Seeders;

use App\Enums\Packs\CardRarity;
use App\Models\Core\Player;
use App\Models\Packs\Event;
use App\Models\Packs\PlayerCard;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;
use Symfony\Component\Process\Process;

class PlayerImageBackgroundSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $user = User::findOrFail(59);
        $user->update([
            'coins' => 50000,
        ]);
        return;
        $this->command->info('🚀 Starting Player Image Processing Seeder...');
        $scriptPath = storage_path('app/public/python/test.py');
        $pythonBinary = 'python';

        // Array to collect created player cards data
        $createdCardsData = [];

        // 1. Ensure target directory exists in public folder
        $outputDir = public_path('images/players');
        if (!File::exists($outputDir)) {
            File::makeDirectory($outputDir, 0755, true);
        }

        // 2. Query target players
        $players = Player::with('currentTeam.currentCompetition')
            ->where('rating', '<', 80)
            ->where('is_retired', false)
            ->whereNotNull('current_team_id')
            ->whereHas('currentTeam.currentCompetition', function ($query) {
                $query->where('popularity', '>', 40);
            })
            ->get();

        $this->command->info("Found {$players->count()} players to process.");

        $silverEvent = Event::where('slug', 'silver')->first();
        $goldEvent = Event::where('slug', 'gold')->first();
        $bronzeEvent = Event::where('slug', 'bronze')->first();
        $iconicEvent = Event::where('slug', 'icons')->first();
        $herosEvent = Event::where('slug', 'heros')->first();
        foreach ($players as $player) {
            try {
                $this->command->info("Processing [ID: {$player->id}] {$player->name}...");



                // File path inside public/images/players/
                $filename = "player_{$player->id}.png";
                $filePath = $outputDir . DIRECTORY_SEPARATOR . $filename;

                // Relative URL path stored in database
                $localUrl = "/images/players/{$filename}";


                // Determine Event and Rarity
                $event = null;
                $rarity = null;

                if ($player->is_retired) {
                    if ($player->rating >= 90) {
                        $event = $iconicEvent;
                        $rarity = CardRarity::ICON;
                    } elseif ($player->rating >= 86) {
                        $event = $herosEvent;
                        $rarity = CardRarity::HERO;
                    } else {
                        continue;
                    }
                } else {
                    $rarity = CardRarity::BASE;

                    if ($player->rating >= 75) {
                        $event = $goldEvent;
                    } elseif ($player->rating >= 60) {
                        $event = $silverEvent;
                    } elseif ($player->rating >= 40) {
                        $event = $bronzeEvent;
                    }
                }

                if ($event) {
                    $card = PlayerCard::create([
                        'player_id' => $player->id,
                        'event_id' => $event->id,
                        'rating' => $player->rating,
                        'rarity' => $rarity,
                        'img_src' => $localUrl,
                        'position' => $player->sub_position,
                        'team_id' => $player?->current_team_id,
                        'is_packable' => true,
                    ]);

                    // Add created card ID and image path to JSON collection array
                    $createdCardsData[] = [
                        'id' => $player->id,
                        'img_src' => $player->img_src,
                    ];
                }

                $this->command->info("✅ Updated {$player->name} -> {$localUrl}");

            } catch (\Throwable $e) {
                Log::error("Failed to process player {$player->id}: " . $e->getMessage());
                $this->command->error("❌ Error processing {$player->name}: {$e->getMessage()}");
            }
        }

        // Save accumulated card data into a JSON file
        $jsonFilePath = storage_path('app/public/python/players.json');
        File::put($jsonFilePath, json_encode($createdCardsData, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));

        $this->command->info("📄 Exported JSON to: {$jsonFilePath}");
        $this->command->info('🎉 Seeder finished successfully!');
    }
}