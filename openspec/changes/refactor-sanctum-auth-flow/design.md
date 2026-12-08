# Design

## Context

See `proposal.md` for motivation and scope. The backend currently runs Laravel 12/13 with both `laravel/passport` and `laravel/sanctum` installed, `User` implementing Passport's `OAuthenticatable`, a React 18 + Redux Toolkit SPA served from the same Laravel origin (`Route::view('/{any}', 'app')`), Laravel Reverb for WebSockets, and a Flutter mobile app (`d:\Projects\football_games_app`) using Dio + `flutter_bloc` + `flutter_secure_storage`.

Because the React web SPA is first-party and same-origin (or same-site) with the Laravel API, Laravel Sanctum natively supports both:
1. **Stateful SPA cookie authentication** (`EnsureFrontendRequestsAreStateful`) for browsers—eliminating token exposure in `localStorage`.
2. **Stateless Bearer token authentication** (`personal_access_tokens`) for native mobile clients.

## Goals / Non-Goals

**Goals:**
- Single authentication guard (`auth:sanctum`) across all REST endpoints (`/api/auth/*`, `/api/v1/*`) and broadcast channel auth (`/api/broadcasting/auth`).
- Clean, maintainable backend service boundaries (`AuthService`, `TokenService`, `RoomAuthorizationService`) with thin controllers and FormRequests.
- Zero tokens in browser `localStorage` / `sessionStorage` for admin, user, and guest web sessions.
- Complete mobile token lifecycle: short-lived access tokens + rotated refresh tokens + single-flight `QueuedInterceptor` + wired `AuthBloc`.
- Hardened security: full CSRF enforcement on web, dedicated auth rate limiters, per-device logout, null-safe `RoleMiddleware`, and room membership checks on Reverb channels.
- Ready extension points for upcoming in-game text chat (Reverb presence/private channels) and voice chat (room-scoped SFU token minting).

**Non-Goals:**
- Acting as an OAuth2/OIDC Identity Provider for third-party external applications.
- Implementing the in-game text chat UI/storage or integrating a specific voice SDK (LiveKit/Agora/WebRTC) in this change—only establishing the shared auth and room authorization boundary they will plug into.
- Migrating legacy mobile non-auth endpoint paths (`/u/*` vs `/v1/*`) outside the auth endpoints.

## Decisions

### 1. Stateful HttpOnly Cookies for Web SPA vs. Stateless Bearer Tokens for Mobile
- **Decision**: Enable Sanctum's stateful middleware (`$middleware->statefulApi()`) in `bootstrap/app.php`. When an auth request arrives from a configured stateful frontend domain (`EnsureFrontendRequestsAreStateful::fromFrontend($request)`), `AuthService` authenticates via the `web` session guard (`Auth::login($user)` + `$request->session()->regenerate()`) and returns the user payload without issuing a PAT. When a request arrives from a non-stateful client (mobile), `TokenService` issues a Sanctum access + refresh token pair.
- **Rationale**: Eliminates XSS token theft on both admin and user dashboards, removes Passport/OIDC complexity, and lets Reverb/Echo authenticate automatically via the session cookie.
- **Alternatives considered**:
  - *Keep Passport PKCE with in-memory tokens*: Still requires custom OIDC `id_token` signing, key rotation, client UUIDs, and silent-renew iframes without any third-party OAuth2 requirement.
  - *Bearer tokens in `localStorage` for web*: Rejected due to XSS exfiltration risk, especially for `admin` accounts.

### 2. Mobile Access/Refresh Token Pair via Sanctum Abilities + Rotation
- **Decision**: Use Sanctum's `personal_access_tokens` table with two explicit token abilities and expiration times:
  - **Access token**: ability `['access']`, expires in **60 minutes** (configurable via `config/auth.php` / env).
  - **Refresh token**: ability `['refresh']`, expires in **30 days**.
  - Register Sanctum's `CheckAbilities` / `CheckForAnyAbility` middleware aliases (`abilities`, `ability`) in `bootstrap/app.php`.
  - Protect normal API routes with `auth:sanctum` and `ability:access` (note: stateful cookie sessions automatically pass Sanctum's `tokenCan()` via `TransientToken`, so web sessions work seamlessly while mobile refresh tokens are blocked from normal endpoints).
  - Protect `POST /api/auth/refresh` with `auth:sanctum` and `ability:refresh`. On refresh, `TokenService::rotateTokens()` revokes the current refresh token (and its paired access token if tracked via token name/device ID) and issues a fresh access + refresh pair.
  - Drop unused single-device `refresh_token` / `refresh_token_expires_at` columns usage from `User` (multi-device tokens live in `personal_access_tokens`).
- **Rationale**: Multi-device native support with zero extra database tables, strict separation between access and refresh credentials, and per-device revocation on `POST /api/auth/logout`.
- **Alternatives considered**:
  - *Single long-lived 6-month PAT*: Poor security posture if stolen; no rotation.
  - *Custom `auth_refresh_tokens` table*: Adds schema/model overhead when Sanctum's `personal_access_tokens` already stores SHA-256 hashed tokens, `abilities`, and `expires_at`.

### 3. Backend Service Layer Structure
- **Decision**: Organize auth logic into three cohesive services registered in `AppServiceProvider`:
  - `App\Services\Auth\AuthService`: credential authentication, registration, guest creation, guest-to-user in-place upgrade (`upgradeGuest`), stateful session login/logout.
  - `App\Services\Auth\TokenService`: mobile access/refresh token pair creation, device-scoped naming (`mobile:{deviceId}:access` / `mobile:{deviceId}:refresh`), refresh rotation, current-device revocation, and `revokeAllTokens`.
  - `App\Services\Auth\RoomAuthorizationService`: checks whether a `User` is an active participant in a `GameInstance` via `GameEntry` (`canJoinRoom`), plus capability methods `canSendChat(User, GameInstance)` and `canJoinVoice(User, GameInstance)` (respecting role/guest rules and future mute flags).
- **Rationale**: Keeps `AuthController` thin, matches the project's `Services/{Domain}/` pattern, and avoids duplicating room-membership queries across `routes/channels.php`, REST controllers, and future chat/voice endpoints.

### 4. Web SPA State Management, CSRF, and Echo Lifecycle
- **Decision**:
  - Replace `AuthProvider` (`react-oidc-context`) and `AuthSync` with a lightweight `AuthBootstrap` component inside Redux `<Provider>` that dispatches `fetchMe` (`GET /api/auth/me`) once on mount.
  - Store `{ user: User | null, status: 'idle' | 'loading' | 'authenticated' | 'unauthenticated' }` in `authSlice.ts` (no `token` field).
  - Update `customBaseQuery.ts` to use `credentials: 'include'`, automatically read the `XSRF-TOKEN` cookie and set the `X-XSRF-TOKEN` header on mutating requests, and call `GET /sanctum/csrf-cookie` before login/register/guest POSTs (or transparently on `419` retry once). On `401` (outside `/api/auth/me` bootstrap), dispatch `clearAuth()`, disconnect Echo, and reset RTK Query cache (`mainApi.util.resetApiState()`).
  - Replace all `useAuth()` usages across the 21 React files with a clean `useAppAuth()` hook backed by Redux `authSlice` + RTK Query auth mutations.
  - Update `resources/js/lib/echo.ts` so `connectEcho()` uses cookie auth (`withCredentials: true` + `X-XSRF-TOKEN` header) instead of a Bearer token, and export `disconnectEcho()` called on logout/401.
- **Rationale**: Single source of truth for admin, user, and guest states; zero OIDC redirect loops; Echo never holds stale tokens.

### 5. Flutter Mobile Auth & Queued Token Refresh
- **Decision**:
  - Wire `AuthBloc` to `AuthRepository` (injecting repository/use cases) and subscribe to a broadcast `Stream<void>` (`onSessionExpired`) emitted by `AuthInterceptor` when refresh fails.
  - Upgrade `AuthInterceptor` to extend Dio's `QueuedInterceptor`:
    - `onRequest`: attach `Authorization: Bearer <accessToken>` (skip if request explicitly marks `isRefreshRequest`).
    - `onError`: on HTTP `401` (excluding `/auth/login`, `/auth/register`, `/auth/guest`, `/auth/refresh`), read `refreshToken` from `FlutterSecureStorage`, execute a single `POST /api/auth/refresh` using a separate bare Dio instance (avoiding interceptor deadlock), save the rotated pair, and retry the failed request. If refresh fails, clear storage and trigger `onSessionExpired`.
- **Rationale**: `QueuedInterceptor` serializes concurrent 401s cleanly in Dio so multiple parallel screen requests trigger exactly one refresh call and all succeed after rotation.

### 6. Future-Proofing for In-Game Chat & Voice Chat
- **Decision**:
  - Switch `Broadcast::routes` in `routes/api.php` from `auth:api` to `auth:sanctum` (stateful cookies work for web; Bearer tokens work for mobile).
  - Update `routes/channels.php` `room.{id}` to call `RoomAuthorizationService::canJoinRoom($user, (int) $id)` before returning the presence payload.
  - Document and structure `RoomAuthorizationService` so future additions require zero auth refactoring:
    - **In-game text chat**: reuse `room.{id}` presence channel or `private-room.{id}.chat` backed by `canSendChat($user, $room)`.
    - **Voice chat (LiveKit / Agora / WebRTC)**: add `POST /api/v1/rooms/{id}/voice-token` behind `['auth:sanctum', 'ability:access']`, validate `canJoinVoice($user, $room)` (default: active room member and non-guest, configurable via `config/game.php` or env), and mint a short-lived room-scoped voice token.

## Risks / Trade-offs

- **[Session cookie cross-origin misconfiguration in local dev / staging]** -> Configure `config/sanctum.php` `stateful` domains, `SESSION_DOMAIN`, `SESSION_SAME_SITE=lax`, `SESSION_HTTP_ONLY=true`, and `config/cors.php` (`supports_credentials => true`, explicit `allowed_origins`) with automated config/feature tests covering stateful vs. stateless requests.
- **[Existing logged-in Passport users invalidated on deploy]** -> Clean break; users re-authenticate once after deployment. Acceptable since current auth is already broken and Passport is being removed.
- **[Guest table growth over time]** -> Mitigate with dedicated `throttle:auth-guest` rate limiter (e.g., 5/min per IP) now and a documented Artisan pruning command (`auth:prune-guests`) or scheduled cleanup for inactive guest accounts.
- **[Flutter mobile `ApiEndpoints` path mismatch for game routes]** -> Out of scope for auth refactor, but auth endpoints (`/auth/login`, `/auth/register`, `/auth/guest`, `/auth/refresh`, `/auth/logout`, `/auth/me`) will be verified to match `/api/auth/*` exactly.

## Migration Plan

1. **Backend**: Configure Sanctum stateful API + abilities + rate limiters, implement `AuthService` / `TokenService` / `RoomAuthorizationService`, update `User` and `AuthController` and routes, remove Passport & `OAuthTokenController` & dead Breeze auth routes, update Pest tests and verify green.
2. **Web SPA**: Remove `react-oidc-context` and `oidc-client-ts`, implement Redux `authSlice` + `AuthBootstrap` + `useAppAuth` + CSRF-aware `customBaseQuery` + cookie-based `echo.ts`, update all 21 React consumer files, verify `npm run build` and admin/user/guest flows.
3. **Mobile App**: Update `AuthRemoteDataSource` / `AuthRepositoryImpl` / `AuthInterceptor` (`QueuedInterceptor`) / `AuthBloc`, verify `flutter analyze` and auth unit tests.
4. **Rollback**: Since Passport removal is a breaking switch, rollback means reverting the git commit/branch and re-running `composer install` + `npm install`.
