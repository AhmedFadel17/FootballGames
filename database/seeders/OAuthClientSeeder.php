<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class OAuthClientSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $clientId = '019fe69e-d553-735c-b903-8d36e00fa8e3';

        DB::table('oauth_clients')->updateOrInsert(
            ['id' => $clientId],
            [
                'name' => 'FootballGames',
                'secret' => null, // public PKCE client
                'provider' => null,
                'redirect_uris' => json_encode([
                    'http://localhost:5173/auth/callback',
                    'http://localhost:8000/auth/callback',
                    'http://127.0.0.1:5173/auth/callback',
                    'http://127.0.0.1:8000/auth/callback',
                    'https://staging.footballgames.app/auth/callback',
                    'https://footballgames.app/auth/callback',
                    'https://truantly-toothiest-shenita.ngrok-free.dev/auth/callback',
                ]),
                'grant_types' => json_encode([
                    'authorization_code',
                    'refresh_token',
                    'urn:ietf:params:oauth:grant-type:device_code',
                ]),
                'revoked' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ]
        );
    }
}

