# Spec Delta

## Purpose

Provides a configurable, low-clutter admin data table supporting merged entity identity columns, persisted column visibility controls, searchable filters with active filter chips, and icon-driven row actions.

## ADDED Requirements

### Requirement: Cached column visibility controls
The system SHALL provide a column visibility selector in the admin table toolbar that allows administrators to toggle optional columns on or off and persist their selection per table in browser storage.

#### Scenario: Toggling a hidden column on and persisting across reloads
- **WHEN** an administrator opens the Columns selector on a table, enables a column that is hidden by default, and reloads the page
- **THEN** the enabled column remains visible in the table

#### Scenario: Resetting columns to defaults
- **WHEN** an administrator clicks "Reset to Default" inside the Columns selector
- **THEN** the table restores its default visible and hidden column configuration and updates the cached preference

#### Scenario: Locked primary columns cannot be hidden
- **WHEN** a column is marked as required (such as the primary entity column)
- **THEN** the Columns selector displays it as locked and prevents the administrator from hiding it

### Requirement: Merged entity identity columns
The system SHALL display core entity identity attributes (such as logo or avatar, name, abbreviation, and country indicator) combined within a single primary cell rather than separate narrow columns.

#### Scenario: Rendering a merged competition identity cell
- **WHEN** the Competitions admin table renders a row
- **THEN** the primary column displays the competition logo, name, abbreviation, and country indicator together in one cell

#### Scenario: Rendering a merged player identity cell
- **WHEN** the Players admin table renders a row
- **THEN** the primary column displays the player avatar, name, country indicator, and position badge together in one cell

### Requirement: Searchable filter controls and active filter chips
The system SHALL support searchable dropdown filters inside the table filter panel and display currently applied filters as removable chips in the table toolbar.

#### Scenario: Searching inside a large filter dropdown
- **WHEN** an administrator types a query into a searchable filter field (such as Country or Competition)
- **THEN** the filter options list filters or queries matching options without closing the filter panel

#### Scenario: Removing an active filter via its chip
- **WHEN** one or more filters are applied and the administrator clicks the dismiss button on an active filter chip
- **THEN** that filter is cleared immediately and the table reloads results from page 1

### Requirement: Icon-driven row actions with tooltips
The system SHALL render row actions as compact icon buttons with descriptive tooltips and visual distinction by intent (scrape, edit, view, delete).

#### Scenario: Inspecting available row actions
- **WHEN** an administrator views a row in a Core entity table
- **THEN** each permitted action displays a clear icon with a tooltip label and distinct styling for destructive actions
