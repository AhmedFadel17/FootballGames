<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('standings', function (Blueprint $table) {
            $table->index(['competition_season_id', 'points', 'goal_difference'], 'idx_standings_cs_rank');
        });

        Schema::table('player_season_stats', function (Blueprint $table) {
            $table->index(['player_id', 'season_id', 'competition_id'], 'idx_player_stats_lookup');
        });

        Schema::table('game_entries', function (Blueprint $table) {
            $table->index(['game_instance_id', 'user_id'], 'idx_game_entries_instance_user');
        });

        Schema::table('audit_logs', function (Blueprint $table) {
            $table->index(['event', 'created_at'], 'idx_audit_logs_event_created');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('standings', function (Blueprint $table) {
            $table->dropIndex('idx_standings_cs_rank');
        });

        Schema::table('player_season_stats', function (Blueprint $table) {
            $table->dropIndex('idx_player_stats_lookup');
        });

        Schema::table('game_entries', function (Blueprint $table) {
            $table->dropIndex('idx_game_entries_instance_user');
        });

        Schema::table('audit_logs', function (Blueprint $table) {
            $table->dropIndex('idx_audit_logs_event_created');
        });
    }
};

