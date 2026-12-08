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
        Schema::table('game_instances', function (Blueprint $table) {
            if (!Schema::hasColumn('game_instances', 'uuid')) {
                $table->uuid('uuid')->nullable()->unique()->after('id');
            }
        });

        Schema::table('games', function (Blueprint $table) {
            if (!Schema::hasColumn('games', 'uuid')) {
                $table->uuid('uuid')->nullable()->unique()->after('id');
            }
        });

        Schema::table('users', function (Blueprint $table) {
            if (!Schema::hasColumn('users', 'uuid')) {
                $table->uuid('uuid')->nullable()->unique()->after('id');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('game_instances', function (Blueprint $table) {
            $table->dropColumn('uuid');
        });

        Schema::table('games', function (Blueprint $table) {
            $table->dropColumn('uuid');
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('uuid');
        });
    }
};

