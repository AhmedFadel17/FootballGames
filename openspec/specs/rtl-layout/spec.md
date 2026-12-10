# rtl-layout Specification

## Purpose

Ensures the application layout, navigation, typography, and directional UI elements mirror cleanly for Right-to-Left (RTL) Arabic rendering and restore to Left-to-Right (LTR) for English.

## Requirements

### Requirement: Document direction and language attributes
The application SHALL set `<html dir="rtl" lang="ar">` when Arabic is active and `<html dir="ltr" lang="en">` when English is active, both on initial page load before React mounts and on live language switches.

#### Scenario: No LTR-to-RTL flash on reload in Arabic
- **WHEN** a user with `app_language` set to `ar` reloads the page
- **THEN** the root `<html>` element has `dir="rtl"` and `lang="ar"` before the first paint

### Requirement: RTL layout mirroring
All layouts (Main, Dashboard, Game, Admin), sidebars, drawers, dropdowns, modals, tables, and form controls SHALL mirror their horizontal alignment, spacing, borders, and positioning in RTL mode.

#### Scenario: Sidebar and navigation mirror in Arabic
- **WHEN** the active language is Arabic (`ar`)
- **THEN** the Dashboard/Admin sidebar docks on the right edge, text aligns to the right (start), and directional chevrons/arrows point in the mirrored direction

### Requirement: Arabic typography
When `dir="rtl"` is active, the application SHALL apply an Arabic-capable font family across body and heading text rather than an English-only condensed font.

#### Scenario: Arabic text renders with Arabic font
- **WHEN** the active language is Arabic (`ar`)
- **THEN** Arabic UI text renders using the configured Arabic font stack

### Requirement: LTR isolation for codes and numeric identifiers
Room codes, scores/timers formatted with colons, email placeholders, and technical identifiers SHALL remain readable in LTR orientation even when the surrounding UI is RTL.

#### Scenario: Room code input in Arabic
- **WHEN** a user enters or views a 6-digit room code while the active language is Arabic (`ar`)
- **THEN** the room code characters render in left-to-right order without digit/character reversal
