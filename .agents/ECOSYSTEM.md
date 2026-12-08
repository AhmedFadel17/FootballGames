# FootballGames Ecosystem

> [!IMPORTANT]
> This file links all parts of the FootballGames ecosystem. Always consider cross-project impacts.

## Projects

| Project | Path | Stack | Purpose |
|---------|------|-------|---------|
| Backend API | `d:\Projects\FootballGames` | Laravel 12, PHP 8.2, PostgreSQL | REST API, WebSocket, Auth |
| Admin Dashboard | `d:\Projects\FootballGames\resources\js` | React 18, TypeScript, Redux Toolkit | Admin CRUD, game management |
| User Dashboard | `d:\Projects\FootballGames\resources\js` | React 18, TypeScript, Redux Toolkit | User-facing web experience |
| Mobile App | `d:\Projects\football_games_app` | Flutter 3.47, Dart 3.13, BLoC | Android/iOS/Web mobile app |
| Data Scraper | `d:\Projects\FootballDB` | Python, BeautifulSoup | Football data ingestion |

## Data Flow
```
FootballDB (Python Scrapers)
  ↓ JSON files
FootballGames (Laravel Backend)
  ├── REST API → React Frontend (Admin + User Dashboards)
  ├── REST API → Flutter Mobile App
  └── WebSocket (Reverb) → Real-time game updates
```

## Shared Contracts
All projects must agree on:
1. **API Response Format**: `{ data: T, message: string, status: number }`
2. **Pagination Format**: `{ items: T[], pageNumber, pageSize, totalPages, totalCount, ... }`
3. **Auth Token**: Bearer token in Authorization header (Sanctum)
4. **Enum Values**: Same integer/string values across PHP, TypeScript, and Dart
5. **Date Format**: ISO 8601 (`YYYY-MM-DDTHH:mm:ss.sssZ`)

## Cross-Project Development Rules
1. **API First**: Define API contracts before implementing frontend/mobile
2. **Type Safety**: Keep TypeScript types and Dart models in sync with PHP DTOs
3. **Test Coverage**: Every new feature needs tests in ALL affected projects
4. **Gap Analysis**: Run gap analysis skill before implementing cross-layer features
5. **Plan Before Code**: Use planning skill for tasks spanning 3+ files
6. **Design First**: Use design skill with Stitch to mockup UI before implementing
