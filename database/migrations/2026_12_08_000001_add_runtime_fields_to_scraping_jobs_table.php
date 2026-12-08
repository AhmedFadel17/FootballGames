<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('scraping_jobs', function (Blueprint $table) {
            if (!Schema::hasColumn('scraping_jobs', 'process_pid')) {
                $table->unsignedBigInteger('process_pid')->nullable()->after('stage');
            }
            if (!Schema::hasColumn('scraping_jobs', 'sync_summary')) {
                $table->json('sync_summary')->nullable()->after('records_scraped');
            }
        });
    }

    public function down(): void
    {
        Schema::table('scraping_jobs', function (Blueprint $table) {
            $cols = [];
            if (Schema::hasColumn('scraping_jobs', 'process_pid')) {
                $cols[] = 'process_pid';
            }
            if (Schema::hasColumn('scraping_jobs', 'sync_summary')) {
                $cols[] = 'sync_summary';
            }
            if (!empty($cols)) {
                $table->dropColumn($cols);
            }
        });
    }
};
