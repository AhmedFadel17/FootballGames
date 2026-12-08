# Spec Delta

## Purpose

Defines cookie-based authentication, CSRF handling, unified route guards, and real-time socket session lifecycle for the React web admin and user dashboards.

## ADDED Requirements

### Requirement: Zero token storage in browser web storage
The web application SHALL authenticate exclusively via HttpOnly session cookies and SHALL NOT store access tokens, refresh tokens, or guest tokens in `localStorage` or `sessionStorage`.

#### Scenario: Web login stores no tokens in localStorage
- **WHEN** a user, admin, or guest signs in through the web SPA
- **THEN** `localStorage` and `sessionStorage` contain no access token, refresh token, or `guest_access_token` keys

### Requirement: Single authentication state bootstrapped from server session
The web application SHALL bootstrap authentication state once on startup by querying `GET /api/auth/me` with credentials included, using the returned user and role as the single source of truth for UI and routing.

#### Scenario: Returning user with valid session cookie
- **WHEN** a user with a valid session cookie loads or refreshes any dashboard URL
- **THEN** the web app fetches `GET /api/auth/me`, hydrates the authenticated user state, and renders the permitted route without redirecting to `/login`

#### Scenario: Unauthenticated visitor loads protected route
- **WHEN** a visitor without a valid session cookie navigates to `/dashboard` or `/dashboard/admin`
- **THEN** `GET /api/auth/me` returns HTTP 401, auth state becomes unauthenticated, and the visitor is redirected once to `/login` without a redirect loop

### Requirement: Role-based dashboard routing and guards
The web application SHALL route authenticated admins to `/dashboard/admin` and authenticated users or guests to `/dashboard`, and SHALL block non-admin users from admin routes.

#### Scenario: Admin sign-in redirects to admin dashboard
- **WHEN** a user with role `admin` signs in on `/login`
- **THEN** the web app navigates to `/dashboard/admin` and grants access to admin routes

#### Scenario: Non-admin blocked from admin routes
- **WHEN** an authenticated `user` or `guest` navigates to any `/dashboard/admin/*` route
- **THEN** the admin route guard redirects them to `/dashboard`

### Requirement: CSRF-aware API requests and clean 401 recovery
The web application SHALL include credentials and the CSRF header on state-changing requests and SHALL clear client auth state and redirect to `/login` when an API call returns HTTP 401.

#### Scenario: Session expires mid-use
- **WHEN** an authenticated web user triggers an API request after their server session has expired and receives HTTP 401
- **THEN** the web app clears client auth state, disconnects active WebSocket connections, and redirects to `/login`

### Requirement: Web logout clears server session and client state
The web application SHALL log out via `POST /api/auth/logout`, disconnect real-time sockets, reset cached API state, and redirect to `/login`.

#### Scenario: User clicks Sign Out
- **WHEN** an authenticated user or admin clicks Sign Out in the dashboard header
- **THEN** the web app posts to `/api/auth/logout`, clears auth and cached query state, disconnects Echo, and navigates to `/login`
