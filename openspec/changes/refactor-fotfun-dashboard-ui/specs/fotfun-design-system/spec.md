# Spec Delta

## Purpose

Defines the FotFun brand identity, Light and Dark mode color tokens derived from the FotFun logo, unified button variants, and standardized entity details page structure.

## ADDED Requirements

### Requirement: FotFun brand naming
All dashboard UI surfaces, navigation headers, page metadata, and default environment labels SHALL display the brand name **FotFun** instead of "Football Games" or "FootballGames".

#### Scenario: Brand display in navigation and metadata
- **WHEN** any user views the sidebar, mobile header, or browser tab title
- **THEN** the brand name appears as **FotFun** paired with the FotFun logo mark

### Requirement: FotFun Light and Dark mode color system
The dashboard shell, sidebar, header, cards, and interactive controls SHALL support both Light Mode and Dark Mode using FotFun logo-derived accents (gold `#FFD700`, vibrant orange `#FF7700`, crimson `#E60023`) without legacy purple or cyan accents.

#### Scenario: Switching between Dark Mode and Light Mode
- **WHEN** the user toggles the theme button in the header
- **THEN** the dashboard background, sidebar, header, cards, borders, and text smoothly switch between Deep Navy dark surfaces (`#0B1326`/`#131B2E`/`#171F33`) and Slate light surfaces (`#F8FAFC`/`#FFFFFF`) with readable contrast

### Requirement: Unified button system
Interactive action buttons across the dashboard and details pages SHALL use a consistent FotFun button variant system (Primary orange, Secondary outline/ghost, Danger crimson) with uniform sizing, focus rings, disabled states, and Dark/Light contrast.

#### Scenario: Rendering primary, secondary, and danger actions
- **WHEN** a page renders primary, secondary, and destructive actions side by side
- **THEN** each button follows the unified FotFun variant styling and maintains accessible contrast in both Light and Dark modes

### Requirement: Standardized entity details page layout
Admin entity details pages SHALL follow a consistent layout comprising multi-level breadcrumbs, a back navigation action, an entity hero card with a unified action button bar, and clearly separated content sections or tabs.

#### Scenario: Admin opens an entity details page
- **WHEN** an Admin views a Player, Team, Competition, Manager, or Country details page
- **THEN** the page displays the multi-level breadcrumb, hero summary with aligned Primary/Secondary/Danger action buttons, and themed Light/Dark content panels
