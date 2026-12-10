# scraper-inspector-drawer Specification

## Purpose

Provides an opposite-side slide-over Inspector Drawer in the Admin Scraper & Health Hub so admins can inspect live stages, manage skipped errors, and view streaming logs without losing their scroll position in Execution History.

## Requirements

### Requirement: Opposite-side slide-over Inspector Drawer
Clicking **Inspect** on any job row in Execution History SHALL open a slide-over drawer docked on the opposite edge of the main sidebar (`end-0` — right in LTR, left in RTL) without scrolling the page.

#### Scenario: Inspecting a job in LTR and RTL
- **WHEN** an admin clicks **Inspect** on a job in Execution History
- **THEN** the Inspector Drawer slides in from the right edge in English (`ltr`) and from the left edge in Arabic (`rtl`), keeping the Execution History table in place

### Requirement: Inspector Drawer controls and tabs
The Inspector Drawer SHALL display job status, overall progress, contextual action buttons (**Pause**, **Resume**, **Retry**, **Cancel**), and three tabs: **Stages**, **Errors**, and **Live Logs**, all localized in English and Arabic.

#### Scenario: Managing errors from the Errors tab
- **WHEN** an admin opens the **Errors** tab inside the Inspector Drawer
- **THEN** they can select individual or all failed records and trigger **Retry**, **Bulk Retry**, **Dismiss**, or **Download .jsonl**
