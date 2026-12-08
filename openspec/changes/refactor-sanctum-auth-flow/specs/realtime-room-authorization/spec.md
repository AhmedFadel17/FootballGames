# Spec Delta

## Purpose

Enforces authenticated, membership-verified access to real-time game room broadcast channels and establishes the authorization boundary for future in-game text chat and voice chat.

## ADDED Requirements

### Requirement: Broadcast channel authentication supports both web cookies and mobile tokens
The system SHALL authenticate `/api/broadcasting/auth` using the unified `auth:sanctum` guard so web clients authenticate via HttpOnly session cookies and mobile clients authenticate via Bearer access tokens.

#### Scenario: Web client authenticates broadcast channel via session cookie
- **WHEN** an authenticated web user connects to Reverb and requests `/api/broadcasting/auth` with credentials and CSRF header
- **THEN** the system authenticates the user via their session cookie without requiring a Bearer token in JavaScript

#### Scenario: Mobile client authenticates broadcast channel via Bearer token
- **WHEN** an authenticated mobile user requests `/api/broadcasting/auth` with a valid access Bearer token
- **THEN** the system authenticates the user and evaluates channel authorization

### Requirement: Room broadcast channels enforce active room membership
The system SHALL authorize `room.{id}` broadcast channels only when the authenticated user is an active participant in the corresponding game room.

#### Scenario: Room member joins room channel
- **WHEN** an authenticated user who has an active entry in room `{id}` subscribes to `room.{id}`
- **THEN** the system authorizes the subscription and returns the user's presence payload (`id`, `username`, `avatar`)

#### Scenario: Non-member blocked from joining room channel
- **WHEN** an authenticated user who is not a participant in room `{id}` attempts to subscribe to `room.{id}`
- **THEN** the system denies the channel subscription with HTTP 403

### Requirement: Reusable room authorization boundary for future chat and voice
The system SHALL centralize room participation and role/capability checks in a dedicated room authorization layer so future in-game text chat channels and room-scoped voice token endpoints reuse the same membership and moderation rules.

#### Scenario: Room authorization exposes chat and voice eligibility checks
- **WHEN** a room feature checks whether a user may access room channels, send in-game chat, or join voice chat in room `{id}`
- **THEN** the authorization layer verifies active room membership and evaluates role-based eligibility rules consistently across REST and broadcast entry points
