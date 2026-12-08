# Tasks

## 1. Backend Sanctum Foundation & Passport Removal

- [x] 1.1 Configure Sanctum stateful API middleware (`$middleware->statefulApi()`), register `abilities` and `ability` middleware aliases, and remove `oauth/*` and `auth/login` from CSRF exclusions in `bootstrap/app.php`; verify with `php artisan route:list` that no CSRF bypass remains.
- [x] 1.2 Update `config/sanctum.php`, `config/auth.php`, and `config/cors.php` (create if missing) with stateful frontend domains, `supports_credentials => true`, explicit allowed origins, and access/refresh token TTL configuration; verify config loads cleanly via `php artisan config:clear`.
- [x] 1.3 Switch `app/Models/User.php` from `Laravel\Passport\HasApiTokens` / `OAuthenticatable` to `Laravel\Sanctum\HasApiTokens`, remove Passport boot config from `app/Providers/AppServiceProvider.php`, and add dedicated auth rate limiters (`auth-login`, `auth-register`, `auth-guest`, `auth-refresh`); verify via `php artisan about` and Pest bootstrap.
- [x] 1.4 Harden `app/Http/Middleware/RoleMiddleware.php` to return HTTP 401 when `$request->user()` is null and HTTP 403 when the user's role is not allowed; verify with a Pest test covering unauthenticated (401) and wrong-role (403) requests.
- [x] 1.5 Remove `laravel/passport` from `composer.json`, delete `app/Http/Controllers/OAuthTokenController.php`, `app/Models/PassportClient.php`, shadowed `routes/auth.php` (and its `require` in `routes/web.php`), and unused `app/Http/Controllers/Auth/*` Breeze controllers; verify `composer dump-autoload` and `php artisan route:list` succeed without missing class errors.

## 2. Backend Auth Service Layer & Endpoints

- [x] 2.1 Implement `App\Services\Auth\TokenService` (mobile access token with `['access']` ability and 60m TTL, refresh token with `['refresh']` ability and 30d TTL, single-use refresh rotation, current-device revocation, and `revokeAllTokens`) and bind it in `AppServiceProvider`; verify with Pest unit/feature tests for ability isolation and refresh rotation.
- [x] 2.2 Implement `App\Services\Auth\AuthService` (credential login supporting email/username, registration always forcing role `user`, guest creation, in-place guest-to-user upgrade preserving user ID/progress, stateful web session login/logout, and stateless mobile token issuance) and add `UpgradeGuestRequest`; verify with Pest feature tests covering both stateful web and stateless mobile flows.
- [x] 2.3 Refactor `app/Http/Controllers/AuthController.php` to delegate to `AuthService` and `TokenService`, and update `routes/api.php` and `routes/web.php` to expose `/api/auth/login`, `/api/auth/register`, `/api/auth/guest` (throttled), `/api/auth/refresh` (`auth:sanctum`, `ability:refresh`), `/api/auth/logout`, `/api/auth/logout-all`, `/api/auth/upgrade-guest`, `/api/auth/me`, and `/api/auth/my-progress`, protecting `/api/v1/*` with `['auth:sanctum', 'ability:access']`; verify `tests/Feature/ApiAuthTest.php` passes for all endpoints, rate limits, CSRF enforcement, and device-scoped logout.

## 3. Real-Time Room Authorization (Reverb, Chat & Voice Readiness)

- [x] 3.1 Implement `App\Services\Auth\RoomAuthorizationService` with `canJoinRoom(User, int $roomId)` (verifying `GameEntry` membership), `canSendChat(User, int $roomId)`, and `canJoinVoice(User, int $roomId)` (enforcing active membership + configurable guest voice policy); verify with Pest unit tests covering members, non-members, and guests.
- [x] 3.2 Update `Broadcast::routes` in `routes/api.php` to use `['auth:sanctum']` and update `room.{id}` in `routes/channels.php` to authorize via `RoomAuthorizationService::canJoinRoom()`; verify with Pest feature tests that room members succeed and non-members receive HTTP 403 on `/api/broadcasting/auth`.

## 4. Web SPA Cookie Auth Refactor (Admin & User Dashboards)

- [x] 4.1 Remove `react-oidc-context` and `oidc-client-ts` from `package.json`, delete `resources/js/api/authConfig.ts`, `resources/js/components/auth/AuthSync.tsx`, and `resources/js/pages/Auth/Callback.tsx`; verify `npm install` completes cleanly.
- [x] 4.2 Refactor `resources/js/store/slices/authSlice.ts` to store `{ user, status }` (no `token` field), add `resources/js/store/apis/infra/auth.api.ts` (RTK Query endpoints for `/sanctum/csrf-cookie`, `/api/auth/login`, `/api/auth/register`, `/api/auth/guest`, `/api/auth/upgrade-guest`, `/api/auth/logout`, `/api/auth/me`), and create `resources/js/hooks/useAppAuth.ts` and `resources/js/components/auth/AuthBootstrap.tsx`; verify TypeScript compilation (`npx tsc --noEmit`).
- [x] 4.3 Update `resources/js/services/customBaseQuery.ts` to send `credentials: 'include'` and `X-XSRF-TOKEN` header, handle `419` CSRF refresh once, and on `401` (excluding `/api/auth/me`) clear auth state, reset RTK Query cache, and disconnect Echo; verify no `localStorage` token reads remain.
- [x] 4.4 Update `resources/js/lib/echo.ts` to authenticate `/api/broadcasting/auth` via cookies + `X-XSRF-TOKEN` (`withCredentials: true`) with explicit `connectEcho()` and `disconnectEcho()` functions; verify TypeScript compilation.
- [x] 4.5 Update `resources/js/index.tsx`, `resources/js/app.tsx`, `ProtectedRoute.tsx`, `AdminRoute.tsx`, `SignInForm.tsx`, `SignUpForm.tsx`, `GuestLogin.tsx`, and all remaining React components/layouts (`UserDropdown`, `DashboardLayout`, `Navbar`, `GameLayout`, `TopNavBar`, `RoomInitializer`, `GuessThePlayerGrid`, `SignIn/index`, `SignUp/index`) to use `useAppAuth()` and Redux auth state; verify zero references to `react-oidc-context`, `oidc-client-ts`, or `guest_access_token` remain and `npm run build` succeeds.

## 5. Flutter Mobile App Auth Refactor (`football_games_app`)

- [x] 5.1 Update `lib/config/api/api_endpoints.dart`, `lib/data/models/auth/auth_response_model.dart`, `lib/data/datasources/remote/auth_remote_datasource.dart`, and `lib/data/repositories/auth_repository_impl.dart` to support `POST /api/auth/refresh`, `POST /api/auth/logout-all`, and `POST /api/auth/upgrade-guest`, persisting both `access_token` and `refresh_token` in `FlutterSecureStorage`; verify with `flutter analyze`.
- [x] 5.2 Upgrade `lib/config/api/api_interceptors.dart` to a `QueuedInterceptor` with single-flight refresh via a bare Dio instance, automatic request retry after rotation, and an `onSessionExpired` broadcast stream on refresh failure; verify with Flutter unit tests simulating concurrent 401 responses and refresh failure.
- [x] 5.3 Wire `lib/presentation/blocs/auth/auth_bloc.dart` (replacing stubbed handlers) to `AuthRepository` and subscribe to `onSessionExpired` to emit `AuthUnauthenticated`; verify with Flutter BLoC tests covering startup check, login, register, guest login, logout, and forced session expiry.

## 6. End-to-End Integration Verification

- [x] 6.1 Run the full backend Pest test suite (`php artisan test`), verify `npm run build` succeeds with zero TypeScript errors, and run `flutter analyze && flutter test` in `d:\Projects\football_games_app` to confirm all web, API, and mobile auth checks pass.
- [x] 6.2 Update `AGENTS.md` authentication section to reflect the new Sanctum cookie + mobile refresh architecture and room authorization service.
