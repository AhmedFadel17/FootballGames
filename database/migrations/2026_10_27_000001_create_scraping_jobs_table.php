<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('scraping_jobs', function (Blueprint $table) {
            $table->id();
            $table->string('job_uuid')->unique()->index();
            $table->string('mode')->default('specific'); // 'bulk', 'specific', 'format'
            $table->string('target_type')->default('player'); // 'player', 'team', 'standings', 'transfers', 'all'
            $table->string('target_identifier')->nullable(); // slug or identifier
            $table->string('competition')->nullable();
            $table->string('season_range')->nullable();
            $table->json('fields')->nullable();
            $table->boolean('auto_format')->default(true);
            $table->boolean('auto_sync')->default(false);
            $table->string('status')->default('pending'); // 'pending', 'running', 'completed', 'failed', 'cancelled'
            $table->integer('progress')->default(0);
            $table->string('stage')->default('queued');
            $table->integer('records_scraped')->default(0);
            $table->longText('log_output')->nullable();
            $table->text('error_message')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('scraping_jobs');
    }
};
