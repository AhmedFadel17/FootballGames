# Proposal

## Why

The current authentication system combines three conflicting mechanisms—a custom Laravel Passport OIDC wrapper, direct Passport Personal Access Tokens, and shadowed Breeze routes—resulting in critical security vulnerabilities (open redirect on GET logout, CSRF-exempt login, tokens in `localStorage`, unthrottled guest creation, open WebSocket room channels) and broken flows across the web dashboards and Flutter mobile app (leaked PATs on web login, missing mobile refresh flow, stubbed mobile `AuthBloc`, stale Echo tokens). Refactoring to a single Laravel Sanctum architecture eliminates these bugs, establishes a clean maintainable service layer, and prepares room authorization for upcoming in-game text chat and voice chat.

## What Changes

- **BREAKING**: Replace Laravel Passport and the custom OIDC endpoints (`/oauth/*`, `/.well-known/openid-configuration`, `/api/auth/userinfo`, `OAuthTokenController`) with Laravel Sanctum (`auth:sanctum`) across all API and broadcast routes.
- **BREAKING**: Replace web SPA OIDC PKCE + `localStorage` token storage (`react-oidc-context`, `oidc-client-ts`, `/auth/callback`, `guest_access_token`) with Sanctum stateful HttpOnly session cookies + CSRF protection for admin, user, and guest sessions.
- **BREAKING**: Remove shadowed legacy Breeze auth routes (`routes/auth.php`) and unused Passport client/token flows; remove CSRF exemptions for `auth/login` and `oauth/*`.
- Introduce a dedicated backend `AuthService` and `TokenService` under `App\Services\Auth\` supporting:
  - Stateful cookie sessions for web SPA (`/api/auth/login`, `/api/auth/register`, `/api/auth/guest`, `/api/auth/logout`, `/api/auth/me`, `/api/auth/upgrade-guest`).
  - Stateless mobile Bearer access tokens (`ability:access`, short-lived) + rotated single-use refresh tokens (`ability:refresh`, 30-day TTL) via `POST /api/auth/refresh`.
  - Per-device logout (`POST /api/auth/logout`) and sign-out-everywhere (`POST /api/auth/logout-all`).
  - Dedicated rate limiters on all public auth endpoints and null-safe `RoleMiddleware` (401 vs 403).
- Refactor the React web frontend (admin and user dashboards) to use Redux `authSlice` as the single source of truth bootstrapped via `GET /api/auth/me`, CSRF-aware `customBaseQuery`, unified `ProtectedRoute` / `AdminRoute`, and cookie-authenticated Echo/Reverb lifecycle (`connectEcho` / `disconnectEcho`).
- Implement full token lifecycle in the Flutter mobile app (`football_games_app`): wire `AuthBloc` to `AuthRepositoryImpl`, add `POST /api/auth/refresh` support, and upgrade `AuthInterceptor` to a `QueuedInterceptor` with single-flight refresh and forced-logout signaling.
- Introduce `RoomAuthorizationService` to enforce room membership (`GameEntry`) on Reverb `room.{id}` broadcast channels and provide a clean authorization hook for future in-game text chat channels and voice chat token minting (e.g., LiveKit/Agora/WebRTC).

## Capabilities

### New Capabilities
- `sanctum-auth-core`: Unified Laravel Sanctum backend authentication, stateful web sessions, mobile access/refresh token rotation with ability isolation, rate limiting, guest lifecycle & upgrade, and role middleware hardening.
- `web-spa-auth`: Cookie-based React SPA authentication, CSRF-aware RTK Query client, unified role-based route guards for admin/user/guest dashboards, and cookie-authenticated Reverb/Echo lifecycle.
- `mobile-token-auth`: Flutter mobile authentication state management (`AuthBloc`), secure token storage, and automatic queued token refresh with session-expiry recovery.
- `realtime-room-authorization`: Sanctum-backed broadcast channel authorization and room membership verification designed for game rooms, future in-game text chat, and future voice chat token minting.

### Modified Capabilities
<!-- No existing specs exist under openspec/specs/. -->

## Impact

- **Backend (`FootballGames`)**: `composer.json` (remove `laravel/passport`), `config/auth.php`, `config/sanctum.php`, `bootstrap/app.php`, `app/Providers/AppServiceProvider.php`, `app/Models/User.php`, `app/Http/Controllers/AuthController.php`, `app/Services/Auth/*`, `app/Http/Middleware/RoleMiddleware.php`, `routes/api.php`, `routes/web.php`, `routes/channels.php`, removal of `OAuthTokenController.php` & dead Breeze controllers, and updated Pest feature tests.
- **Web Frontend (`FootballGames/resources/js`)**: `package.json` (remove `react-oidc-context`, `oidc-client-ts`), `index.tsx`, `app.tsx`, `store/slices/authSlice.ts`, `services/customBaseQuery.ts`, `lib/echo.ts`, `components/guards/*`, `pages/AuthPages/*`, and all components currently calling `useAuth()` (21 files).
- **Mobile App (`football_games_app`)**: `lib/config/api/api_interceptors.dart`, `lib/config/api/api_endpoints.dart`, `lib/data/datasources/remote/auth_remote_datasource.dart`, `lib/data/repositories/auth_repository_impl.dart`, `lib/presentation/blocs/auth/*`.
- **Assumptions**: Full removal of Passport/OIDC/Breeze legacy auth is in scope; guest-to-user account upgrade is included; future voice chat eligibility for guests is configurable via room authorization policy (default: registered users for voice, room participants for text chat).
