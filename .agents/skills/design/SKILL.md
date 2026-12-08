---
name: design
description: >-
  Use this skill when creating UI designs or mockups for the FootballGames project.
  Uses Stitch (generative UI) to create interactive design prototypes for both
  the React frontend (admin/user dashboards) and the Flutter mobile app.
  Activate when designing new pages, components, or when the user asks for UI mockups.
---

# Design Skill (Stitch Integration)

## Overview
Use Stitch / Generative UI to create interactive design mockups before implementing UI components. This ensures design review happens before coding.

## Design System

### Color Palette
| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| Primary | #1B5E20 | #4CAF50 | Buttons, headers, accents |
| Secondary | #FFC107 | #FFD54F | Highlights, badges |
| Background | #F5F5F5 | #121212 | Page background |
| Surface | #FFFFFF | #1E1E1E | Cards, modals |
| Error | #E53935 | #E53935 | Errors, destructive actions |
| Success | #4CAF50 | #4CAF50 | Success states |
| Gold | #FFD700 | #FFD700 | 1st place, premium |
| Silver | #C0C0C0 | #C0C0C0 | 2nd place |
| Bronze | #CD7F32 | #CD7F32 | 3rd place |

### Typography (Google Fonts - Poppins)
- Heading 1: 28sp, Bold
- Heading 2: 24sp, SemiBold
- Heading 3: 20sp, SemiBold
- Body 1: 16sp, Regular
- Body 2: 14sp, Regular
- Caption: 12sp, Regular

### Spacing Scale
- xs: 4px, sm: 8px, md: 16px, lg: 24px, xl: 32px, xxl: 48px

### Border Radius
- Small: 8px, Default: 12px, Large: 16px

## Design Workflow

### Step 1: Wireframe
Create a low-fidelity wireframe using Stitch to establish layout and information hierarchy.

### Step 2: Component Design
Design individual components:
- Game cards (with difficulty badges, player counts)
- Player cards (with stats, team info)
- Leaderboard rows
- Navigation patterns (bottom nav for mobile, sidebar for web)

### Step 3: Page Design
Combine components into full page designs:
- Splash screen
- Login / Register
- Home (game list, featured games, recent results)
- Game pages (Bingo grid, Top List, Career path, Grid puzzle)
- Profile (stats, achievements, history)
- Settings (theme toggle, notifications, language)

### Step 4: Responsive Design
- Mobile (375px): Flutter app primary target
- Tablet (768px): Responsive Flutter layout
- Desktop (1440px): React admin dashboard

## Component Library

### Shared Components (both React and Flutter)
1. **GameCard**: Shows game name, icon, difficulty, player count
2. **PlayerCard**: Player photo, name, position, team badge
3. **TeamBadge**: Team logo with name
4. **StatBadge**: Stat value with label and icon
5. **DifficultyBadge**: Color-coded difficulty indicator
6. **LeaderboardRow**: Rank, avatar, name, score
7. **CountdownTimer**: Animated countdown for timed games
8. **ScoreDisplay**: Animated score with XP/coins earned

### Game-Specific Components
1. **BingoGrid**: NxN grid with conditions and match indicators
2. **TopListRanking**: Numbered list with drag-and-drop
3. **CareerTimeline**: Horizontal timeline with team logos
4. **GridPuzzle**: Interactive grid with row/column headers

## Using Stitch for Mockups
When creating designs, use the generative_ui skill to render interactive HTML/CSS mockups. Include:
- Proper color tokens from the design system
- Responsive layouts
- Interactive states (hover, active, disabled)
- Dark mode variant
- Animation suggestions (use Framer Motion for React, flutter_animate for Flutter)

## Platform Considerations

### React Frontend (Admin Dashboard)
- Use Tailwind CSS classes
- MUI components for complex widgets
- Sidebar navigation layout
- Data tables with sorting/filtering (GenericTable pattern)

### React Frontend (User Dashboard)
- Card-based layouts
- Game-focused UI with animations
- Real-time updates via WebSocket

### Flutter Mobile App
- Material 3 design
- Bottom navigation
- Smooth page transitions (go_router)
- Cached network images
- Shimmer loading states
- Pull-to-refresh patterns
