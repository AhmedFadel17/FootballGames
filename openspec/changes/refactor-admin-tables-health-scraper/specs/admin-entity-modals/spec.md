# Spec Delta

## Purpose

Provides a unified Create and Edit modal form experience for Core admin entities, replacing ad-hoc creation modals and inline table cell editing.

## ADDED Requirements

### Requirement: Unified Create and Edit modal flow
The system SHALL use a shared form modal component for both creating new records and editing existing records across Core admin tables (`Competitions`, `Teams`, `Players`, `Managers`, `Seasons`), rather than inline table cell editing.

#### Scenario: Creating a new entity via the shared modal
- **WHEN** an administrator clicks the "Add" button on a Core entity page
- **THEN** the modal opens in Create mode with empty/default field values and submits a create request on save

#### Scenario: Editing an existing entity via the shared modal
- **WHEN** an administrator clicks the Edit action icon on a Core entity table row
- **THEN** the modal opens in Edit mode pre-populated with that record's current values (including fields currently hidden in the table) and submits an update request on save

### Requirement: Grouped form sections and live media preview
The system SHALL organize modal form fields into clear logical sections and display a live image preview whenever an entity includes an image or logo URL field.

#### Scenario: Updating an image URL shows a live preview
- **WHEN** an administrator enters or edits an image URL in a Core entity Create/Edit modal
- **THEN** the modal displays a live preview of the image (or a graceful fallback placeholder if empty or invalid)

### Requirement: Validation feedback and dirty-state protection
The system SHALL display field-level validation errors returned by client checks or the backend API inside the modal and disable submission while a save request is in flight.

#### Scenario: Backend validation error on submit
- **WHEN** a modal submission fails with HTTP 422 validation errors
- **THEN** the modal remains open, preserves user input, and displays the validation error messages to the administrator

#### Scenario: Successful save closes modal and refreshes table
- **WHEN** a Create or Edit submission succeeds
- **THEN** the modal closes, shows a confirmation notification, and refreshes the table data
