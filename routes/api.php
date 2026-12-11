<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\Core\AdminScraperController;
use App\Http\Controllers\Core\CompetitionController;
use App\Http\Controllers\Core\CompetitionSeasonController;
use App\Http\Controllers\Core\ContinentController;
use App\Http\Controllers\Core\CountryController;
use App\Http\Controllers\Core\ManagerController;
use App\Http\Controllers\Core\PlayerController;
use App\Http\Controllers\Core\SeasonController;
use App\Http\Controllers\Core\TeamController;
use App\Http\Controllers\GameEngine\GameController;
use App\Http\Controllers\GameEngine\GameInstanceController;
use App\Http\Controllers\GameEngine\GameResultController;
use App\Http\Controllers\GamesList\BingoGameController;
use App\Http\Controllers\GamesList\CareerGameController;
use App\Http\Controllers\GamesList\GridGameController;
use App\Http\Controllers\GamesList\GuessThePlayerController;
use App\Http\Controllers\GamesList\TopListGameController;
use App\Http\Controllers\Packs\CosmeticController;
use App\Http\Controllers\Packs\EventController;
use App\Http\Controllers\Packs\PackController;
use App\Http\Controllers\Packs\PackDropRuleController;
use App\Http\Controllers\Packs\PlayerCardController;
use App\Http\Controllers\Packs\PowerupController;
use App\Http\Controllers\Packs\UserStoreController;
use Illuminate\Support\Facades\Broadcast;
use Illuminate\Support\Facades\Route;


// ─── WebSocket Broadcast Auth ─────────────────────────────────────────────────
Route::get('/user', fn(\Illuminate\Http\Request $r) => $r->user())
    ->middleware(['auth:sanctum', 'ability:access']);
Broadcast::routes(['middleware' => ['auth:sanctum', 'ability:access']]);


// ─── Public Auth Endpoints ───────────────────────────────────────────────────
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:auth-register');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:auth-login');
    Route::post('/guest', [AuthController::class, 'guestLogin'])->middleware('throttle:auth-guest');
});

// ─── Mobile Refresh Token Rotation (refresh ability only) ────────────────────
Route::middleware(['auth:sanctum', 'ability:refresh', 'throttle:auth-refresh'])
    ->prefix('auth')
    ->group(function () {
        Route::post('/refresh', [AuthController::class, 'refresh']);
    });

// ─── Public App Version Check & Client Telemetry ─────────────────────────────
Route::prefix('app')->group(function () {
    Route::get('/version-check', [\App\Http\Controllers\Api\AppVersionController::class, 'checkVersion']);
});
Route::post('/telemetry/logs', [\App\Http\Controllers\Api\TelemetryLogController::class, 'ingest'])->middleware('throttle:60,1');


// ─── Authenticated Auth Endpoints (stateful cookie OR access token) ──────────
Route::middleware(['auth:sanctum', 'ability:access'])->prefix('auth')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/logout-all', [AuthController::class, 'logoutAll']);
    Route::post('/upgrade-guest', [AuthController::class, 'upgradeGuest']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::get('/my-progress', [AuthController::class, 'myProgress']);
});


// ─── Authenticated API routes ─────────────────────────────────────────────────
Route::middleware(['auth:sanctum', 'ability:access'])->prefix('v1')->group(function () {

    //-----------------------------All Authenticated User-----------------------------
    Route::middleware(['role:user,guest,admin'])->group(function () {
        Route::get('games', [GameController::class, 'index']);
        Route::get('lookups/countries', [CountryController::class, 'getOptions']);
        Route::get('lookups/competitions', [CompetitionController::class, 'getOptions']);
        Route::get('lookups/teams', [TeamController::class, 'getOptions']);
        Route::get('lookups/players', [PlayerController::class, 'getOptions']);
        Route::get('lookups/managers', [ManagerController::class, 'getOptions']);
        Route::get('lookups/packs', [PackController::class, 'getOptions']);
        Route::get('lookups/events', [EventController::class, 'getOptions']);
        Route::get('lookups/player-cards', [PlayerCardController::class, 'getOptions']);

        // FCM Device Registration
        Route::post('user/devices/fcm-token', [\App\Http\Controllers\Api\UserDeviceController::class, 'store']);
        Route::delete('user/devices/fcm-token', [\App\Http\Controllers\Api\UserDeviceController::class, 'destroy']);

        // Home Summary, User Notifications, Profile & Settings
        Route::get('home/summary', [\App\Http\Controllers\Api\HomeSummaryController::class, 'index']);
        Route::prefix('notifications')->group(function () {
            Route::get('', [\App\Http\Controllers\Api\UserNotificationController::class, 'index']);
            Route::post('read-all', [\App\Http\Controllers\Api\UserNotificationController::class, 'markAllAsRead']);
            Route::post('{id}/read', [\App\Http\Controllers\Api\UserNotificationController::class, 'markAsRead']);
        });
        Route::prefix('user')->group(function () {
            Route::put('profile', [\App\Http\Controllers\Api\UserProfileSettingsController::class, 'updateProfile']);
            Route::get('settings', [\App\Http\Controllers\Api\UserProfileSettingsController::class, 'getSettings']);
            Route::put('settings', [\App\Http\Controllers\Api\UserProfileSettingsController::class, 'updateSettings']);
        });
    });

    //-----------------------------User-----------------------------
    //--------------------------------------------------------------
    Route::middleware(['role:user,guest'])->group(function () {

        Route::prefix('rooms')->group(function () {
            Route::post('{id}/leave', [GameInstanceController::class, 'leaveRoom']);
            Route::get('{id}/results', [GameResultController::class, 'getByGameInstanceId']);
        });

        Route::prefix('games-list')->group(function () {
            Route::prefix('bingo')->group(function () {
                Route::get('{id}', [BingoGameController::class, 'getGameInstance']);
                Route::get('{id}/conditions', [BingoGameController::class, 'getConditions']);
                Route::post('', [BingoGameController::class, 'startGame']);
                Route::post('{id}/skip', [BingoGameController::class, 'skip']);
                Route::post('{id}/check/{pos}', [BingoGameController::class, 'check']);
                Route::get('{id}/next-match', [BingoGameController::class, 'nextMatch']);
            });

            Route::prefix('career')->group(function () {
                Route::get('{id}', [CareerGameController::class, 'getGameInstance']);
                Route::post('{id}/reveal', [CareerGameController::class, 'reveal']);
                Route::post('{id}/guess', [CareerGameController::class, 'guess']);
                Route::post('', [CareerGameController::class, 'startGame']);
            });

            Route::prefix('football-grid')->group(function () {
                Route::get('/{id}', [GridGameController::class, 'getGameInstanceDetails']);
                Route::post('', [GridGameController::class, 'startGame']);
                Route::post('/{id}/submit', [GridGameController::class, 'submitAnswer']);
            });

            Route::prefix('top-list')->group(function () {
                Route::get('/{id}', [TopListGameController::class, 'getGameInstanceDetails']);
                Route::post('/start', [TopListGameController::class, 'startGame']);
                Route::post('/{id}/check/{objectId}', [TopListGameController::class, 'check']);
            });


            Route::prefix('guess-the-player')->group(function () {
                Route::get('instance/{room_id}', [GuessThePlayerController::class, 'getByInstanceId']);
                Route::get('game/{id}', [GuessThePlayerController::class, 'getById']);
                Route::post('create', [GuessThePlayerController::class, 'create']);
                Route::post('join', [GuessThePlayerController::class, 'join']);
                Route::post('join-with-code', [GuessThePlayerController::class, 'joinWithCode']);
                Route::post('assignments/{assignment_id}/submit', [GuessThePlayerController::class, 'submitAnswer']);
                Route::post('assignments/{assignment_id}/ask', [GuessThePlayerController::class, 'askPlayer']);
            });
        });

        // ─── User Store & Pack Opening ─────────────────────────────────
        Route::prefix('store')->group(function () {
            Route::get('packs', [UserStoreController::class, 'packs']);
            Route::get('powerups', [UserStoreController::class, 'powerups']);
            Route::get('cosmetics', [UserStoreController::class, 'cosmetics']);
            Route::post('open-pack', [UserStoreController::class, 'openPack']);
        });

        // ─── User Team & Inventory ─────────────────────────────────────
        Route::prefix('my-team')->group(function () {
            Route::get('cards', [UserStoreController::class, 'myCards']);
            Route::get('powerups', [UserStoreController::class, 'myPowerups']);
            Route::get('cosmetics', [UserStoreController::class, 'myCosmetics']);
            Route::get('lineup', [UserStoreController::class, 'getLineup']);
            Route::post('lineup', [UserStoreController::class, 'saveLineup']);
        });
    });


    //-----------------------------Admin-----------------------------
    //--------------------------------------------------------------
    Route::middleware(['role:admin'])->group(function () {
        Route::apiResource('games', GameController::class)->except('index');
        Route::prefix('admin/games-list')->group(function () {
            Route::apiResource('bingo', BingoGameController::class);
            Route::apiResource('top-list', TopListGameController::class);
            Route::apiResource('football-grid', GridGameController::class);
            Route::apiResource('player-career', CareerGameController::class);
        });
        Route::get('competitions/{id}/teams', [CompetitionController::class, 'getTeams']);
        Route::apiResource('competitions', CompetitionController::class);
        Route::get('competition-seasons/{id}/standings', [CompetitionSeasonController::class, 'getStandings']);
        Route::apiResource('competition-seasons', CompetitionSeasonController::class);
        Route::apiResource('continents', ContinentController::class);
        Route::apiResource('countries', CountryController::class);
        Route::apiResource('managers', ManagerController::class);
        Route::apiResource('players', PlayerController::class);
        Route::apiResource('seasons', SeasonController::class);
        Route::apiResource('teams', TeamController::class);

        Route::apiResource('powerups', PowerupController::class);
        Route::apiResource('cosmetics', CosmeticController::class);
        Route::post('packs/open', [PackController::class, 'open']);
        Route::apiResource('packs', PackController::class);
        Route::apiResource('events', EventController::class);
        Route::apiResource('player-cards', PlayerCardController::class);
        Route::apiResource('pack-drop-rules', PackDropRuleController::class);

        Route::prefix('scraper')->group(function () {
            Route::get('health', [AdminScraperController::class, 'health']);
            Route::get('config', [AdminScraperController::class, 'getConfig']);
            Route::post('run', [AdminScraperController::class, 'run']);
            Route::get('jobs', [AdminScraperController::class, 'listJobs']);
            Route::get('jobs/{uuid}', [AdminScraperController::class, 'getJobStatus']);
            Route::post('jobs/{uuid}/cancel', [AdminScraperController::class, 'cancel']);
            Route::post('jobs/{uuid}/pause', [AdminScraperController::class, 'pause']);
            Route::post('jobs/{uuid}/resume', [AdminScraperController::class, 'resume']);
            Route::post('jobs/{uuid}/retry', [AdminScraperController::class, 'retry']);
            Route::get('jobs/{uuid}/errors', [AdminScraperController::class, 'listErrors']);
            Route::post('jobs/{uuid}/errors/retry', [AdminScraperController::class, 'retryErrors']);
            Route::post('jobs/{uuid}/errors/dismiss', [AdminScraperController::class, 'dismissErrors']);
            Route::get('jobs/{uuid}/errors/download', [AdminScraperController::class, 'downloadErrors']);
            Route::post('sync', [AdminScraperController::class, 'syncToDatabase']);
        });

        // Data Health & Coverage Metrics
        Route::prefix('data-health')->group(function () {
            Route::get('summary', [\App\Http\Controllers\Core\AdminDataHealthController::class, 'summary']);
            Route::get('competitions', [\App\Http\Controllers\Core\AdminDataHealthController::class, 'competitions']);
            Route::post('trigger-update', [\App\Http\Controllers\Core\AdminDataHealthController::class, 'triggerTargetedUpdate']);
        });

        // App Versions Management
        Route::apiResource('app-versions', \App\Http\Controllers\Api\Admin\AdminAppVersionController::class);

        // Push Notifications & User Devices Management
        Route::prefix('notifications')->group(function () {
            Route::get('devices', [\App\Http\Controllers\Api\Admin\AdminPushNotificationController::class, 'index']);
            Route::post('send', [\App\Http\Controllers\Api\Admin\AdminPushNotificationController::class, 'sendTest']);
        });



    });
});
