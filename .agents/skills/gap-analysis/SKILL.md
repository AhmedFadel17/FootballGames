---
name: gap-analysis
description: >-
  Use this skill to check for gaps and mismatches between different parts of the
  FootballGames ecosystem before starting implementation. Validates consistency
  between backend API, frontend types, Flutter models, database schema, and
  documentation. Activate before implementing any cross-layer feature or when
  the user asks to check for inconsistencies.
---

# Gap Analysis Skill

## Overview
Before implementing any feature that spans multiple layers, run this gap analysis to identify mismatches and missing pieces.

## Gap Categories

### 1. API Contract Gaps
Check consistency between:
- **Laravel Routes** (`routes/api.php`) ↔ **Frontend API calls** (`store/apis/`)
- **Laravel Routes** ↔ **Flutter API endpoints** (`config/api/api_endpoints.dart`)
- **Laravel Controllers** response shape ↔ **TypeScript types** ↔ **Dart models**
- **Form Request validation** ↔ **Frontend form validation** ↔ **Flutter validators**

### 2. Data Model Gaps
Check consistency between:
- **Database migrations** ↔ **Eloquent models** (columns, relationships)
- **Eloquent models** ↔ **Laravel Resources** (JSON transformers)
- **Laravel Resources** ↔ **TypeScript interfaces** (`types/models/`)
- **TypeScript interfaces** ↔ **Dart models** (`data/models/`)
- **Dart models** ↔ **Domain entities** (`domain/entities/`)

### 3. Enum Gaps
Check that enums are consistent across:
- PHP Enums (`app/Enums/`)
- TypeScript Enums (`types/enums/`)
- Dart Enums (`core/enums/`)

### 4. Feature Parity Gaps
For each user-facing feature, verify:
- Backend API endpoint exists and is documented
- Frontend admin page exists (if admin feature)
- Frontend user page exists (if user feature)
- Flutter mobile page exists (if mobile feature)
- WebSocket event exists (if real-time feature)

## Analysis Procedure

### Step 1: Identify Scope
What feature/entity am I analyzing? Which layers does it touch?

### Step 2: Trace Data Flow
```
Database Table → Migration → Model → Service → Controller → Route
                                                    ↓
Frontend:  TypeScript Type → API Slice → Redux State → React Component
Flutter:   Dart Model → DataSource → Repository → UseCase → BLoC → Page
```

### Step 3: Compare Contracts
For each model/entity:
1. List ALL fields in the database migration
2. List ALL fields in the Eloquent model
3. List ALL fields in the API Resource/Response DTO
4. List ALL fields in the TypeScript interface
5. List ALL fields in the Dart model
6. Compare and flag mismatches

### Step 4: Report Findings
Create a gap report with:
- 🔴 **Critical**: Missing fields, wrong types, broken API contracts
- 🟡 **Warning**: Inconsistent naming, missing optional fields
- 🟢 **Info**: Suggestions for improvement

## Quick Check Commands
```bash
# List all API routes
./vendor/bin/sail artisan route:list --json

# List all migrations
ls database/migrations/

# List all TypeScript model files
ls resources/js/types/models/

# List all Dart model files
ls football_games_app/lib/data/models/
```

## Cross-Project Link Map
```
FootballDB (Scraper)
  ↓ (scraped JSON data)
FootballGames (Backend)
  ├── API → Frontend (React Admin/User Dashboard)
  └── API → Mobile App (Flutter)
```

## Common Mismatch Patterns
1. **Snake_case vs camelCase**: PHP/DB uses snake_case, TS/Dart may use camelCase
2. **Nullable fields**: DB allows null but frontend doesn't handle it
3. **Date formats**: Backend returns ISO 8601, frontend expects different format
4. **Enum values**: Integer enums in PHP vs string enums in frontend
5. **Relationship loading**: Backend includes relation but frontend type doesn't have it
6. **Pagination format**: Backend paginator shape vs frontend expectations
