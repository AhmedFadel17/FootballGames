<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class HomeSummaryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $today = now()->startOfDay();

        // Active games list directly from games table
        $games = collect();
        if (Schema::hasTable('games')) {
            $query = DB::table('games')->orderBy('id');
            if (Schema::hasColumn('games', 'is_active')) {
                $query->where('is_active', true);
            }
            $games = $query->get()->map(fn ($g) => [
                'id' => (int) $g->id,
                'name' => (string) ($g->name ?? $g->title ?? 'Game'),
                'slug' => (string) ($g->slug ?? strtolower(str_replace(' ', '-', (string) ($g->name ?? 'game')))),
                'description' => (string) ($g->description ?? ''),
            ]);
        }

        // Featured daily challenge = first active game (or null if none seeded)
        $featuredGame = $games->first();
        $dailyChallenge = $featuredGame ? [
            'id' => $featuredGame['id'],
            'title' => $featuredGame['name'],
            'slug' => $featuredGame['slug'],
            'description' => $featuredGame['description'] !== ''
                ? $featuredGame['description']
                : 'Test your football IQ in today\'s featured match!',
            'ends_at' => now()->endOfDay()->toIso8601String(),
        ] : null;

        // Top 3 players today from real game_results
        $topPlayersToday = collect();
        if (Schema::hasTable('game_results') && Schema::hasColumn('game_results', 'user_id') && Schema::hasColumn('game_results', 'score')) {
            $topPlayersToday = DB::table('game_results')
                ->leftJoin('users', 'users.id', '=', 'game_results.user_id')
                ->select([
                    'game_results.user_id',
                    'users.name',
                    'users.username',
                    DB::raw('SUM(game_results.score) as total_score'),
                    DB::raw('COUNT(*) as matches_played'),
                ])
                ->where('game_results.created_at', '>=', $today)
                ->groupBy('game_results.user_id', 'users.name', 'users.username')
                ->orderByDesc('total_score')
                ->limit(3)
                ->get()
                ->values()
                ->map(fn ($row, $idx) => [
                    'rank' => $idx + 1,
                    'user_id' => (int) $row->user_id,
                    'name' => (string) ($row->name ?? $row->username ?? 'Player'),
                    'username' => $row->username,
                    'score' => (int) $row->total_score,
                    'matches_played' => (int) $row->matches_played,
                ]);
        }

        // Distinct active players in the last 30 minutes
        $activePlayersCount = 0;
        if (Schema::hasTable('game_entries') && Schema::hasColumn('game_entries', 'user_id')) {
            $activePlayersCount = (int) DB::table('game_entries')
                ->where('created_at', '>=', now()->subMinutes(30))
                ->distinct('user_id')
                ->count('user_id');
        }

        return response()->json([
            'data' => [
                'online_players_count' => $activePlayersCount,
                'daily_challenge' => $dailyChallenge,
                'games' => $games->values(),
                'top_players_today' => $topPlayersToday->values(),
            ],
        ]);
    }
}
