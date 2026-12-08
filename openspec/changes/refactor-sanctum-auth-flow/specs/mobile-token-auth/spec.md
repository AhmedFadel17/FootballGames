# Spec Delta

## Purpose

Defines secure token persistence, automatic single-flight token refresh, and authentication state management for the Flutter mobile application.

## ADDED Requirements

### Requirement: Mobile authentication state lifecycle
The Flutter mobile application SHALL restore, authenticate, register, guest-authenticate, and log out users through its authentication state manager backed by remote API calls and encrypted device storage.

#### Scenario: App startup restores authenticated session
- **WHEN** the mobile app launches with valid stored tokens
- **THEN** it calls `GET /api/auth/me` and transitions to the authenticated state with the current user profile

#### Scenario: App startup with no stored tokens
- **WHEN** the mobile app launches with no stored access or refresh token
- **THEN** it transitions directly to the unauthenticated state

#### Scenario: Login, register, and guest actions persist token pair
- **WHEN** a mobile user logs in, registers, or joins as guest successfully
- **THEN** the app stores both the access token and refresh token in encrypted device storage and transitions to the authenticated state

### Requirement: Automatic single-flight token refresh on HTTP 401
The mobile HTTP client SHALL intercept HTTP 401 responses on protected endpoints, execute at most one concurrent `POST /api/auth/refresh` request, persist the rotated token pair, and retry all queued failed requests.

#### Scenario: Concurrent requests trigger a single refresh
- **WHEN** multiple in-flight mobile API requests fail with HTTP 401 due to an expired access token while a valid refresh token is stored
- **THEN** the interceptor sends exactly one `POST /api/auth/refresh` request, saves the new access and refresh tokens, and retries every queued request with the new Bearer token

#### Scenario: Refresh failure forces clean sign-out
- **WHEN** `POST /api/auth/refresh` fails with HTTP 401 or HTTP 403
- **THEN** the mobile app clears all stored tokens and notifies the authentication state manager to transition to the unauthenticated state

### Requirement: Mobile logout clears remote and local tokens
The mobile application SHALL revoke its current device tokens on the server and clear encrypted local storage on logout, even if the network request fails.

#### Scenario: Logout while offline still clears local session
- **WHEN** a mobile user initiates logout while offline
- **THEN** the app clears stored access and refresh tokens locally and transitions to the unauthenticated state
