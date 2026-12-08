<?php

namespace Tests\Feature;

use App\Jobs\ExecuteScraperJob;
use App\Models\Core\ScrapingJob;
use App\Models\User;
use App\Services\Scraper\DataIngestionService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class AdminScraperApiTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function it_returns_scraper_config_with_all_ecosystem_targets_and_modes()
    {
        $admin = User::factory()->create(['role' => 'admin']);
        Sanctum::actingAs($admin, ['access']);

        $response = $this->getJson('/api/v1/scraper/config');

        $response->assertOk()
            ->assertJsonStructure([
                'competitions',
                'default_seasons',
                'modes',
                'target_types',
                'player_fields',
                'squad_fields',
            ]);

        $targets = collect($response->json('target_types'))->pluck('value')->all();
        $this->assertEquals(
            ['player', 'team', 'standings', 'transfers', 'competition', 'team_honours', 'all'],
            $targets
        );

        $modes = collect($response->json('modes'))->pluck('value')->all();
        $this->assertEquals(['specific', 'bulk', 'format'], $modes);
    }

    #[Test]
    public function it_returns_runtime_health_diagnostics_for_admin()
    {
        $admin = User::factory()->create(['role' => 'admin']);
        Sanctum::actingAs($admin, ['access']);

        $response = $this->getJson('/api/v1/scraper/health');

        $response->assertOk()
            ->assertJsonStructure([
                'ready',
                'checks' => [
                    'project_path' => ['ok', 'path', 'message'],
                    'registry' => ['ok', 'path', 'competitions_count', 'message'],
                    'python' => ['ok', 'binary', 'version', 'message'],
                    'imports' => ['ok', 'modules', 'message'],
                    'formatted_dir' => ['ok', 'path', 'writable', 'message'],
                    'queue' => ['ok', 'connection', 'message'],
                ],
                'checked_at',
            ]);

        $this->assertTrue($response->json('ready'));
        $this->assertGreaterThanOrEqual(15, $response->json('checks.registry.competitions_count'));
    }

    #[Test]
    public function it_reports_unready_diagnostics_when_scraper_path_is_invalid()
    {
        config(['scraper.project_path' => 'D:/NonExistentScraperPath_XYZ']);

        $admin = User::factory()->create(['role' => 'admin']);
        Sanctum::actingAs($admin, ['access']);

        $response = $this->getJson('/api/v1/scraper/health');

        $response->assertOk();
        $this->assertFalse($response->json('ready'));
        $this->assertFalse($response->json('checks.project_path.ok'));
        $this->assertFalse($response->json('checks.registry.ok'));
    }

    #[Test]
    public function it_allows_admin_to_dispatch_scraper_job()
    {
        Queue::fake();

        $admin = User::factory()->create(['role' => 'admin']);
        Sanctum::actingAs($admin, ['access']);

        $payload = [
            'mode' => 'specific',
            'target_type' => 'player',
            'slug' => 'e-haaland-326208',
            'fields' => ['bio', 'market_value'],
            'auto_format' => true,
            'auto_sync' => false,
        ];

        $response = $this->postJson('/api/v1/scraper/run', $payload);

        $response->assertStatus(202)
            ->assertJsonStructure([
                'message',
                'job' => ['id', 'job_uuid', 'target_type', 'target_identifier', 'status'],
            ]);

        $this->assertDatabaseHas('scraping_jobs', [
            'target_type' => 'player',
            'target_identifier' => 'e-haaland-326208',
            'status' => 'pending',
        ]);
    }

    #[Test]
    public function it_rejects_invalid_specific_mode_requests_with_422()
    {
        Queue::fake();

        $admin = User::factory()->create(['role' => 'admin']);
        Sanctum::actingAs($admin, ['access']);

        $this->postJson('/api/v1/scraper/run', [
            'mode' => 'specific',
            'target_type' => 'player',
        ])->assertStatus(422);

        $this->postJson('/api/v1/scraper/run', [
            'mode' => 'specific',
            'target_type' => 'all',
        ])->assertStatus(422);
    }

    #[Test]
    public function it_allows_admin_to_fetch_job_status()
    {
        $admin = User::factory()->create(['role' => 'admin']);
        Sanctum::actingAs($admin, ['access']);

        $job = ScrapingJob::create([
            'job_uuid' => 'test-uuid-1234',
            'mode' => 'specific',
            'target_type' => 'player',
            'target_identifier' => 'e-haaland-326208',
            'status' => 'running',
            'progress' => 45,
            'stage' => 'scraping',
        ]);

        $response = $this->getJson("/api/v1/scraper/jobs/{$job->job_uuid}");

        $response->assertOk()
            ->assertJson([
                'job_uuid' => 'test-uuid-1234',
                'status' => 'running',
                'progress' => 45,
            ]);
    }

    #[Test]
    public function it_allows_admin_to_cancel_job_and_skips_execution_for_cancelled_pending_jobs()
    {
        $admin = User::factory()->create(['role' => 'admin']);
        Sanctum::actingAs($admin, ['access']);

        $job = ScrapingJob::create([
            'job_uuid' => 'test-uuid-5678',
            'mode' => 'bulk',
            'target_type' => 'standings',
            'status' => 'pending',
            'progress' => 0,
            'stage' => 'queued',
        ]);

        $response = $this->postJson("/api/v1/scraper/jobs/{$job->job_uuid}/cancel");

        $response->assertOk();
        $this->assertDatabaseHas('scraping_jobs', [
            'job_uuid' => 'test-uuid-5678',
            'status' => 'cancelled',
            'stage' => 'cancelled',
            'process_pid' => null,
        ]);

        // Running ExecuteScraperJob on an already-cancelled job must preserve cancelled status
        $workerJob = new ExecuteScraperJob($job->id);
        $workerJob->handle(app(DataIngestionService::class));

        $job->refresh();
        $this->assertEquals('cancelled', $job->status);
    }

    #[Test]
    public function it_queues_async_database_sync_and_persists_sync_summary()
    {
        Queue::fake();

        $admin = User::factory()->create(['role' => 'admin']);
        Sanctum::actingAs($admin, ['access']);

        $response = $this->postJson('/api/v1/scraper/sync', ['target_type' => 'all']);

        $response->assertStatus(202)
            ->assertJsonStructure([
                'message',
                'job' => ['id', 'job_uuid', 'mode', 'target_type', 'status'],
            ]);

        $this->assertDatabaseHas('scraping_jobs', [
            'job_uuid' => $response->json('job.job_uuid'),
            'mode' => 'sync',
            'target_type' => 'all',
            'status' => 'pending',
        ]);

        Queue::assertPushed(\App\Jobs\SyncScraperDataJob::class);

        // Execute SyncScraperDataJob against an isolated empty fixture dir and verify sync_summary persisted
        $emptyDir = storage_path('framework/testing/empty_sync_' . uniqid());
        \Illuminate\Support\Facades\File::makeDirectory($emptyDir . '/output/formatted', 0755, true);
        config([
            'scraper.project_path' => $emptyDir,
            'scraper.allow_legacy_fallback' => false,
        ]);

        try {
            $jobModel = ScrapingJob::where('job_uuid', $response->json('job.job_uuid'))->firstOrFail();
            (new \App\Jobs\SyncScraperDataJob($jobModel->id))->handle(app(DataIngestionService::class));

            $jobModel->refresh();
            $this->assertEquals('completed', $jobModel->status);
            $this->assertEquals(100, $jobModel->progress);
            $this->assertIsArray($jobModel->sync_summary);
            $this->assertArrayHasKey('teams', $jobModel->sync_summary);
            $this->assertArrayHasKey('transfers', $jobModel->sync_summary);
        } finally {
            \Illuminate\Support\Facades\File::deleteDirectory($emptyDir);
        }
    }

    #[Test]
    public function it_denies_non_admin_from_accessing_scraper()
    {
        $user = User::factory()->create(['role' => 'user']);
        Sanctum::actingAs($user, ['access']);

        $this->getJson('/api/v1/scraper/config')->assertForbidden();
        $this->getJson('/api/v1/scraper/health')->assertForbidden();
    }
}
