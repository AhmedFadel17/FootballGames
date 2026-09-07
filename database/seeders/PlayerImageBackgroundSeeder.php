<?php

namespace Database\Seeders;

use App\Models\Core\Player;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver as GdDriver;
use CloudinaryLabs\CloudinaryLaravel\Facades\Cloudinary;

class PlayerImageBackgroundSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->command->info('🚀 Starting Player Image Processing Seeder...');

        // Initialize Intervention Image Manager with GD driver
        $manager = new ImageManager(new GdDriver());

        // 1. Get players with popularity > 95 and a valid image URL
        $players = Player::where('popularity', '>', 95)
            ->whereNotNull('img_src')
            ->limit(1)
            ->get();

        $this->command->info("Found {$players->count()} players to process.");

        foreach ($players as $player) {
            try {
                $this->command->info("Processing [ID: {$player->id}] {$player->name}...");

                // 2. Fetch image binary via Laravel HTTP client
                $response = Http::get($player->img_src);

                if ($response->failed()) {
                    $this->command->error("Failed to download image for {$player->name}");
                    continue;
                }

                // 3. Load image into Intervention Image
                $image = $manager->read($response->body());

                // 4. Process pixels: replace white/near-white background with transparency
                $this->removeWhiteBackground($image);

                // 5. Encode image as PNG buffer
                $pngEncoded = $image->toPng()->toString();

                // 6. Upload directly to Cloudinary using a Data URI
                $base64Image = 'data:image/png;base64,' . base64_encode($pngEncoded);

                $uploadedFile = Cloudinary::upload($base64Image, [
                    'folder' => 'players',
                    'public_id' => "player_{$player->id}_transparent",
                    'overwrite' => true,
                ]);

                $cloudinaryUrl = $uploadedFile->getSecurePath();

                // 7. Update player record in Database
                // $player->update([
                //     'img_src' => $cloudinaryUrl,
                // ]);

                $this->command->info("✅ Updated {$player->name} -> {$cloudinaryUrl}");

            } catch (\Throwable $e) {
                Log::error("Failed to process player {$player->id}: " . $e->getMessage());
                $this->command->error("❌ Error processing {$player->name}: {$e->getMessage()}");
            }
        }

        $this->command->info('🎉 Seeder finished successfully!');
    }


    private function removeWhiteBackground($image): void
    {
        $width = $image->width();
        $height = $image->height();
        $threshold = 230;

        for ($x = 0; $x < $width; $x++) {
            for ($y = 0; $y < $height; $y++) {
                $color = $image->pickColor($x, $y);

                // Convert color hex string (#ffffff) to RGB integers
                $hex = ltrim($color->toHex(), '#');
                if (strlen($hex) === 6) {
                    $r = hexdec(substr($hex, 0, 2));
                    $g = hexdec(substr($hex, 2, 2));
                    $b = hexdec(substr($hex, 4, 2));

                    if ($r > $threshold && $g > $threshold && $b > $threshold) {
                        $image->drawPixel($x, $y, 'rgba(0, 0, 0, 0)');
                    }
                }
            }
        }
    }
}