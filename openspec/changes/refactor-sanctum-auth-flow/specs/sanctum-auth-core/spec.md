# Spec Delta

## Purpose

Provides unified, secure authentication and session management for web and mobile clients, including credential sign-in, registration, guest sessions, token rotation, rate limiting, and role-based access control.

## ADDED Requirements

### Requirement: Credential login supports stateful web and stateless mobile clients
The system SHALL authenticate users by email or username and password, issuing an HttpOnly session cookie for stateful web SPA requests and a short-lived access token plus a longer-lived refresh token for stateless mobile API clients.

#### Scenario: Successful web login
- **WHEN** a stateful web client submits valid credentials with a valid CSRF token to `POST /api/auth/login`
- **THEN** the system regenerates the session, sets an HttpOnly session cookie, and returns HTTP 200 with the authenticated user profile and no persistent token required in client storage

#### Scenario: Successful mobile login
- **WHEN** a stateless mobile client submits valid credentials to `POST /api/auth/login`
- **THEN** the system returns HTTP 200 with a short-lived Bearer access token, a refresh token, explicit expiration metadata, and the authenticated user profile

#### Scenario: Invalid credentials
- **WHEN** any client submits an incorrect password or unknown identifier to `POST /api/auth/login`
- **THEN** the system increments the login rate limiter and returns HTTP 422 with a generic authentication error

### Requirement: New account registration creates user role accounts
The system SHALL register new accounts via `POST /api/auth/register` with validated unique email and username, always assigning the `user` role regardless of client payload.

#### Scenario: Successful registration
- **WHEN** a client submits valid registration details to `POST /api/auth/register`
- **THEN** the system creates a user with role `user`, authenticates the client (session cookie for web, access and refresh token pair for mobile), and returns HTTP 201 with the user profile

#### Scenario: Role escalation attempt ignored
- **WHEN** a client includes `role: "admin"` in the `POST /api/auth/register` payload
- **THEN** the system ignores the supplied role and creates the account with role `user`

### Requirement: Refresh token rotation and ability isolation
The system SHALL restrict normal protected API endpoints to access tokens only and SHALL rotate refresh tokens as single-use credentials via `POST /api/auth/refresh`.

#### Scenario: Refresh token rejected on protected API route
- **WHEN** a client sends a refresh token as the Bearer token to any normal `/api/v1/*` or `/api/auth/me` endpoint
- **THEN** the system rejects the request with HTTP 403

#### Scenario: Valid refresh token rotates token pair
- **WHEN** a mobile client sends a valid, unrevoked refresh token to `POST /api/auth/refresh`
- **THEN** the system revokes the submitted refresh token, issues a new access token and a new refresh token, and returns HTTP 200

#### Scenario: Replayed refresh token is rejected
- **WHEN** a client submits a previously rotated or revoked refresh token to `POST /api/auth/refresh`
- **THEN** the system rejects the request with HTTP 401

### Requirement: Device-scoped and global logout
The system SHALL revoke only the current device session or token pair on `POST /api/auth/logout` and SHALL revoke all sessions and tokens for the user on `POST /api/auth/logout-all`.

#### Scenario: Single-device logout preserves other devices
- **WHEN** a user logged in on both web and mobile calls `POST /api/auth/logout` from web
- **THEN** the web session is invalidated while the mobile device tokens remain valid

#### Scenario: Logout-all revokes all active devices
- **WHEN** an authenticated user calls `POST /api/auth/logout-all`
- **THEN** all active access and refresh tokens for that user are revoked and the current session is invalidated

#### Scenario: Legacy open-redirect logout endpoint removed
- **WHEN** a client requests `GET /oauth/logout` with a `post_logout_redirect_uri` parameter
- **THEN** the endpoint is not available and does not redirect to external domains

### Requirement: Guest sessions and guest-to-user upgrade
The system SHALL allow rate-limited guest session creation via `POST /api/auth/guest` with role `guest` and SHALL allow an authenticated guest to upgrade to a full `user` account via `POST /api/auth/upgrade-guest` while preserving user ID and game progress.

#### Scenario: Guest session initialization
- **WHEN** an unauthenticated client calls `POST /api/auth/guest` within rate limits
- **THEN** the system creates a guest user with role `guest` and initializes a web session or mobile token pair

#### Scenario: Guest upgrades to registered user
- **WHEN** an authenticated guest submits valid email, username, name, and password to `POST /api/auth/upgrade-guest`
- **THEN** the system updates the existing guest record in place to role `user` and returns HTTP 200 with the updated user profile

#### Scenario: Non-guest rejected from upgrade endpoint
- **WHEN** a user with role `user` or `admin` calls `POST /api/auth/upgrade-guest`
- **THEN** the system rejects the request with HTTP 403

### Requirement: Auth endpoint rate limiting and CSRF protection
The system SHALL enforce rate limits on all public authentication endpoints and SHALL enforce CSRF verification on stateful web authentication requests.

#### Scenario: Excessive guest creation throttled
- **WHEN** a client exceeds the configured rate limit on `POST /api/auth/guest`
- **THEN** the system responds with HTTP 429 and does not create additional guest records

#### Scenario: Stateful login without CSRF token rejected
- **WHEN** a browser sends a stateful `POST /api/auth/login` request without a valid CSRF token
- **THEN** the system rejects the request with HTTP 419

### Requirement: Null-safe role-based route authorization
The system SHALL distinguish unauthenticated requests from unauthorized role access on all role-protected endpoints.

#### Scenario: Unauthenticated access to protected route
- **WHEN** an unauthenticated client calls a role-protected endpoint
- **THEN** the system returns HTTP 401 without throwing an unhandled server error

#### Scenario: Insufficient role on admin route
- **WHEN** a user with role `user` or `guest` calls an `admin`-only endpoint
- **THEN** the system returns HTTP 403
