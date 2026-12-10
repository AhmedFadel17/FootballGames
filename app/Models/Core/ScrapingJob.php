<?php

namespace App\Models\Core;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ScrapingJob extends Model
{
    protected $fillable = [
        'job_uuid',
        'mode',
        'target_type',
        'target_identifier',
        'competition',
        'season_range',
        'fields',
        'auto_format',
        'auto_sync',
        'status',
        'progress',
        'stage',
        'process_pid',
        'records_scraped',
        'sync_summary',
        'checkpoint',
        'error_log_path',
        'log_output',
        'error_message',
    ];

    protected $casts = [
        'fields' => 'array',
        'auto_format' => 'boolean',
        'auto_sync' => 'boolean',
        'progress' => 'integer',
        'process_pid' => 'integer',
        'records_scraped' => 'integer',
        'sync_summary' => 'array',
        'checkpoint' => 'array',
    ];

    public function errors(): HasMany
    {
        return $this->hasMany(ScrapingJobError::class, 'scraping_job_id');
    }
}
