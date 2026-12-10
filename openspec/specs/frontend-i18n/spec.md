# frontend-i18n Specification

## Purpose

Provides complete English (`en`) and Arabic (`ar`) UI localization across all frontend views, components, validation messages, and notifications, while keeping database entity data untranslated.

## Requirements

### Requirement: Complete EN/AR UI translation coverage
The frontend SHALL render all static UI labels, navigation items, buttons, headings, table headers, modals, empty states, and tooltips in the active language (`en` or `ar`) across Main, Auth, Dashboard/Games Hub, all 5 Games, User, and Admin views.

#### Scenario: Switching language updates all visible UI text
- **WHEN** the user switches the language from English (`en`) to Arabic (`ar`) using the language switcher
- **THEN** all visible UI copy on the active page and navigation updates immediately to Arabic without requiring a page reload

#### Scenario: Admin panel is localized
- **WHEN** an admin user views any Admin page or `GenericTable` CRUD modal in Arabic
- **THEN** all table headers, action buttons, filters, pagination labels, and form field labels render in Arabic

### Requirement: Language preference persistence
The frontend SHALL persist the selected language (`en` or `ar`) in `localStorage` under `app_language` and restore it on subsequent visits, defaulting to `en` when unset.

#### Scenario: Returning user keeps selected language
- **WHEN** a user selects Arabic (`ar`) and reloads the application
- **THEN** the application initializes in Arabic (`ar`)

### Requirement: Localized client-side validation and error messages
The frontend SHALL display client-side form validation messages and API/network error toasts in the active language (`en` or `ar`).

#### Scenario: Validation error in Arabic
- **WHEN** a user submits an invalid form while the active language is Arabic (`ar`)
- **THEN** the field validation errors render in Arabic

### Requirement: Database entity data remains untranslated
The frontend SHALL display database-backed football entity data (player names, team names, competition names, country names, and scraped records) as returned by the API without client-side translation.

#### Scenario: Football entity names in Arabic UI
- **WHEN** a user plays a game or views an admin table in Arabic (`ar`)
- **THEN** the UI chrome is in Arabic while player, team, and competition names remain in their stored form
