---
name: project-automation
description: >-
  Use this skill for automating repetitive tasks across the FootballGames ecosystem.
  Covers CI/CD setup, database migrations, code generation, deployment scripts,
  and development workflow automation. Activate when the user asks about automation,
  CI/CD, deployment, or wants to automate a repetitive workflow.
---

# Project Automation Skill

## Overview
This skill covers automation workflows across the FootballGames ecosystem.

## Development Automation

### Laravel Backend
```bash
# Fresh database with seeds
./vendor/bin/sail artisan migrate:fresh --seed

# Generate model/controller/migration
./vendor/bin/sail artisan make:model ModelName -mcr

# Run queue worker
./vendor/bin/sail artisan queue:work

# Clear all caches
./vendor/bin/sail artisan optimize:clear
```

### Flutter App
```bash
# Code generation (freezed, json_serializable)
flutter pub run build_runner build --delete-conflicting-outputs

# Watch mode for code gen
flutter pub run build_runner watch --delete-conflicting-outputs

# Build APK
flutter build apk --release

# Build iOS
flutter build ios --release

# Build web
flutter build web --release
```

### Frontend (React)
```bash
# Dev server
./vendor/bin/sail npm run dev

# Production build
./vendor/bin/sail npm run build

# Type checking
./vendor/bin/sail npx tsc --noEmit
```

## Data Pipeline Automation (FootballDB)
```bash
# Run full scraping pipeline
cd d:\Projects\FootballDB
python -m scrapers.runner

# Run specific scraper
python -m scrapers.1_competitions
python -m scrapers.2_teams
python -m scrapers.3_players

# Run formatter pipeline
python -m formatters.pipeline
```

## Database Sync Workflow
1. Run FootballDB scrapers to get fresh data
2. Run formatters to normalize data
3. Import formatted data into FootballGames Laravel backend
4. Verify data integrity

## Pre-commit Checklist
- [ ] `flutter analyze` passes (mobile app)
- [ ] `./vendor/bin/pint` passes (PHP formatting)
- [ ] All tests pass
- [ ] No TypeScript errors
- [ ] Database migrations are reversible

## Deployment Automation
- Backend: Docker via Laravel Sail
- Frontend: Built with Vite, served by Laravel
- Mobile: Flutter build for Android/iOS
- Data: Python scraper pipeline
