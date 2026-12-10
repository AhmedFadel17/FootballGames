<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('scraping_jobs', function (Blueprint $table) {
            if (!Schema::hasColumn('scraping_jobs', 'checkpoint')) {
                $table->json('checkpoint')->nullable()->after('sync_summary');
            }
            if (!Schema::hasColumn('scraping_jobs', 'error_log_path')) {
                $table->string('error_log_path')->nullable()->after('checkpoint');
            }
        });

        if (!Schema::hasTable('scraping_job_errors')) {
            Schema::create('scraping_job_errors', function (Blueprint $table) {
                $table->id();
                $table->foreignId('scraping_job_id')->constrained('scraping_jobs')->cascadeOnDelete();
                $table->string('entity_type', 64)->index();
                $table->string('identifier', 255)->nullable()->index();
                $table->json('payload')->nullable();
                $table->text('error_message');
                $table->string('status', 32)->default('pending')->index();
                $table->unsignedInteger('attempts')->default(1);
                $table->timestamps();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('scraping_job_errors');

        Schema::table('scraping_jobs', function (Blueprint $table) {
            if (Schema::hasColumn('scraping_jobs', 'error_log_path')) {
                $table->dropColumn('error_log_path');
            }
            if (Schema::hasColumn('scraping_jobs', 'checkpoint')) {
                $table->dropColumn('checkpoint');
            }
        });
    }
};
