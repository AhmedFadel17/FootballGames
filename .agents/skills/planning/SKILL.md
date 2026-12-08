---
name: planning
description: >-
  Use this skill when starting a large task or feature that requires careful planning.
  Creates implementation plans that are reviewed before coding begins.
  Activate when the user asks to plan a feature, create an implementation plan,
  or when a task spans multiple files/components/layers of the architecture.
---

# Planning Skill

## Overview
For any task that touches 3+ files or spans multiple architecture layers, create an implementation plan BEFORE writing code.

## When to Create a Plan
- New feature spanning backend + frontend + mobile
- Database schema changes with migrations
- New game type implementation
- API endpoint additions with frontend integration
- Refactoring that affects multiple components
- Any task the user explicitly asks to plan

## Plan Template

### 1. Objective
- Clear one-sentence description of what will be built
- Link to related issues/requests

### 2. Scope Analysis
- Which projects are affected? (Backend / Frontend / Mobile / Scraper)
- Which layers? (DB / API / Service / Controller / UI)
- Estimated files to create/modify

### 3. Architecture Decisions
- Data model changes (new tables, columns, relationships)
- API contract (new endpoints, request/response shapes)
- State management approach (BLoC events/states, Redux slices)
- UI component hierarchy

### 4. Implementation Steps (Ordered)

Phase 1: Database & Models
- 1.1 Migration for new table
- 1.2 Eloquent model with relationships
- 1.3 Factory and seeder

Phase 2: Backend Logic
- 2.1 DTO (Request/Response)
- 2.2 Service layer
- 2.3 Controller
- 2.4 Routes
- 2.5 Form Request validation

Phase 3: Frontend (Admin Dashboard)
- 3.1 TypeScript types/models
- 3.2 RTK Query API slice
- 3.3 React components
- 3.4 Route registration

Phase 4: Mobile App (Flutter)
- 4.1 Dart models
- 4.2 Repository & data source
- 4.3 BLoC (events, states, bloc)
- 4.4 UI pages & widgets
- 4.5 Route registration

Phase 5: Testing
- 5.1 Backend feature tests (Pest)
- 5.2 Frontend component tests
- 5.3 Flutter widget/bloc tests

Phase 6: Review & Polish
- 6.1 Code review checklist
- 6.2 Manual testing
- 6.3 Documentation update

### 5. Dependencies & Risks
- External dependencies
- Breaking changes
- Migration risks

### 6. Testing Strategy
- Unit test targets
- Integration test scenarios
- Edge cases to cover

## Plan Review Checklist
Before starting implementation, verify:
- [ ] All affected files are identified
- [ ] Database changes are backward-compatible (or migration plan exists)
- [ ] API contracts are defined (request/response JSON)
- [ ] TypeScript and Dart types match API contracts
- [ ] No circular dependencies introduced
- [ ] Testing strategy covers happy path + error cases
- [ ] User has reviewed and approved the plan

## Plan Storage
Save implementation plans as artifacts or in the project:
- `IMPLEMENTATION_PLAN.md` in the project root for active plans
- Archive completed plans in `.agents/plans/` directory
