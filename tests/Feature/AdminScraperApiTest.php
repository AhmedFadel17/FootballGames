<?php

namespace Tests\Feature;

use App\Models\Core\ScrapingJob;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Queue;
use Laravel\Passport\Passport;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class AdminScraperApiTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function it_returns_scraper_config_for_admin()
    {
        $admin = User::factory()->create(['role' => 'admin']);
        Passport::actingAs($admin, ['*']);

        $response = $this->getJson('/api/v1/scraper/config');

        $response->assertOk()
            ->assertJsonStructure([
                'competitions',
                'default_seasons',
                'target_types',
                'player_fields',
                'squad_fields',
            ]);
    }

    #[Test]
    public function it_allows_admin_to_dispatch_scraper_job()
    {
        Queue::fake();

        $admin = User::factory()->create(['role' => 'admin']);
        Passport::actingAs($admin, ['*']);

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
    public function it_allows_admin_to_fetch_job_status()
    {
        $admin = User::factory()->create(['role' => 'admin']);
        Passport::actingAs($admin, ['*']);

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
    public function it_allows_admin_to_cancel_job()
    {
        $admin = User::factory()->create(['role' => 'admin']);
        Passport::actingAs($admin, ['*']);

        $job = ScrapingJob::create([
            'job_uuid' => 'test-uuid-5678',
            'mode' => 'bulk',
            'target_type' => 'standings',
            'status' => 'running',
            'progress' => 20,
        ]);

        $response = $this->postJson("/api/v1/scraper/jobs/{$job->job_uuid}/cancel");

        $response->assertOk();
        $this->assertDatabaseHas('scraping_jobs', [
            'job_uuid' => 'test-uuid-5678',
            'status' => 'cancelled',
        ]);
    }

    #[Test]
    public function it_denies_non_admin_from_accessing_scraper()
    {
        $user = User::factory()->create(['role' => 'user']);
        Passport::actingAs($user, ['*']);

        $response = $this->getJson('/api/v1/scraper/config');
        $response->assertForbidden();
    }
}
