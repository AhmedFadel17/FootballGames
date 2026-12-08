<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class ScraperProgressUpdated implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public string $jobUuid;
    public int $progress;
    public string $stage;
    public string $message;
    public ?array $payload;

    public function __construct(string $jobUuid, int $progress, string $stage, string $message, ?array $payload = null)
    {
        $this->jobUuid = $jobUuid;
        $this->progress = $progress;
        $this->stage = $stage;
        $this->message = $message;
        $this->payload = $payload;
    }

    public function broadcastOn(): array
    {
        return [
            new Channel('admin-scraper'),
        ];
    }

    public function broadcastAs(): string
    {
        return 'scraper.progress';
    }
}
