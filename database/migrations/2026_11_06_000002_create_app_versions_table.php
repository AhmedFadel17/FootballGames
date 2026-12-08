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
        Schema::create('app_versions', function (Blueprint $table) {
            $table->id();
            $table->string('platform', 30)->index(); // android, ios, web
            $table->string('min_version', 30);      // below this is forced update
            $table->string('latest_version', 30);   // newest available version
            $table->boolean('force_update')->default(false);
            $table->string('update_url', 1000);
            $table->text('release_notes')->nullable();
            $table->boolean('is_active')->default(true)->index();
            $table->timestamps();

            $table->unique(['platform', 'is_active', 'latest_version']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('app_versions');
    }
};

