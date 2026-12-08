<?php

return [
    /*
    |--------------------------------------------------------------------------
    | FootballDB Scraper Project Path
    |--------------------------------------------------------------------------
    | Absolute or relative path to the FootballDB repository containing
    | cli/runner.py, scrapers/competitions_registry.json, and output/formatted/.
    */
    'project_path' => env('SCRAPER_PROJECT_PATH', base_path('../FootballDB')),

    /*
    |--------------------------------------------------------------------------
    | Python Executable Path
    |--------------------------------------------------------------------------
    | Python binary used to invoke `python -m cli.runner`.
    */
    'python_path' => env('SCRAPER_PYTHON_PATH', 'python'),

    /*
    |--------------------------------------------------------------------------
    | Legacy Public Storage Fallback
    |--------------------------------------------------------------------------
    | When false (default), DataIngestionService reads strictly from
    | {project_path}/output/formatted/ to prevent stale storage/app/public/data/
    | files from shadowing newly scraped outputs.
    */
    'allow_legacy_fallback' => (bool) env('SCRAPER_ALLOW_LEGACY_FALLBACK', false),

    /*
    |--------------------------------------------------------------------------
    | Process Timeout (Seconds)
    |--------------------------------------------------------------------------
    */
    'process_timeout' => (int) env('SCRAPER_PROCESS_TIMEOUT', 3600),

    /*
    |--------------------------------------------------------------------------
    | Playwright Fallback Flag
    |--------------------------------------------------------------------------
    */
    'use_playwright' => (bool) env('SCRAPER_USE_PLAYWRIGHT', false),

    /*
    |--------------------------------------------------------------------------
    | Default Season Range Offered in Admin UI
    |--------------------------------------------------------------------------
    */
    'default_seasons' => range(2018, 2027),
];
