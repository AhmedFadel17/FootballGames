---
name: testing
description: >-
  Use this skill when implementing tests for any part of the FootballGames ecosystem.
  Covers Pest PHP tests for backend, Jest/React Testing Library for frontend,
  Flutter widget/integration/unit tests for the mobile app, and pytest for FootballDB scrapers.
  Activate when adding new features, fixing bugs, or when the user asks to write tests.
---

# Testing Skill

## Overview
Every new feature or bug fix MUST include corresponding tests. This skill guides test creation across all parts of the ecosystem.

## Backend Testing (Laravel + Pest)

### Running Tests
```bash
# All tests
./vendor/bin/sail artisan test

# Specific test
./vendor/bin/sail artisan test --filter=TestName

# With coverage
./vendor/bin/sail artisan test --coverage
```

### Test Structure
- `tests/Feature/` — Feature/integration tests
- `tests/Unit/` — Unit tests
- Use Pest's `it()` and `test()` syntax
- Use `RefreshDatabase` trait for DB tests

### Test Patterns
1. **Controller Tests**: Test API endpoints, status codes, JSON structure
2. **Service Tests**: Test business logic in isolation
3. **Model Tests**: Test relationships, scopes, accessors
4. **Validation Tests**: Test form request validators

### Example Feature Test
```php
uses(RefreshDatabase::class);

it('can list games', function () {
    $user = User::factory()->create();
    Game::factory()->count(3)->create();

    $response = $this->actingAs($user)
        ->getJson('/api/v1/u/games');

    $response->assertOk()
        ->assertJsonCount(3, 'data');
});
```

## Frontend Testing (React + Jest)

### Running Tests
```bash
./vendor/bin/sail npm run test
```

### Test Patterns
1. **Component Tests**: Render, interact, assert
2. **Redux Tests**: Test slices and API hooks
3. **Integration Tests**: Test page-level flows

## Flutter App Testing

### Running Tests
```bash
# Unit & widget tests
flutter test

# With coverage
flutter test --coverage

# Integration tests
flutter test integration_test/

# Specific test file
flutter test test/unit/blocs/auth_bloc_test.dart
```

### Test Structure
```
test/
├── unit/
│   ├── blocs/          # BLoC unit tests
│   ├── models/         # Model serialization tests  
│   ├── repositories/   # Repository tests
│   └── usecases/       # UseCase tests
├── widget/
│   ├── pages/          # Page widget tests
│   └── widgets/        # Component widget tests
└── integration/
    └── app_test.dart   # Full app integration tests
```

### Example BLoC Test
```dart
import 'package:bloc_test/bloc_test.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:mocktail/mocktail.dart';

class MockAuthRepository extends Mock implements AuthRepository {}

void main() {
  group('AuthBloc', () {
    late AuthBloc authBloc;
    late MockAuthRepository mockRepo;

    setUp(() {
      mockRepo = MockAuthRepository();
      authBloc = AuthBloc(authRepository: mockRepo);
    });

    blocTest<AuthBloc, AuthState>(
      'emits [AuthLoading, AuthAuthenticated] on successful login',
      build: () {
        when(() => mockRepo.login(any(), any()))
            .thenAnswer((_) async => Right(testUser));
        return authBloc;
      },
      act: (bloc) => bloc.add(AuthLoginRequested(
        email: 'test@test.com',
        password: 'password',
      )),
      expect: () => [
        isA<AuthLoading>(),
        isA<AuthAuthenticated>(),
      ],
    );
  });
}
```

## FootballDB Testing (Python + pytest)

### Running Tests
```bash
cd d:\Projects\FootballDB
python -m pytest tests/ -v
```

## Testing Checklist
Before marking any feature as complete:
- [ ] Unit tests cover all new business logic
- [ ] Integration/feature tests cover new API endpoints
- [ ] Widget tests cover new UI components (Flutter)
- [ ] Edge cases are tested (empty data, errors, unauthorized)
- [ ] All existing tests still pass
- [ ] Test naming follows convention: `it('should do X when Y')`
