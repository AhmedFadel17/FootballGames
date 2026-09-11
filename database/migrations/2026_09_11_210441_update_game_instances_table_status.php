<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('game_instances', function (Blueprint $table) {
            $table->dropColumn('status');
            $table->unsignedTinyInteger('status')->default(0)->after('end_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('game_instances', function (Blueprint $table) {
            $table->dropColumn('status');
            $table->string('status')->default('pending')->after('end_at');
        });
    }
};
