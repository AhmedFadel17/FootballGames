# Implementation Plan: Centralized Error Handling (Clean Architecture & SOLID, Translated in App & Frontend)

Centralize error handling across the **Flutter Mobile App** (`football_games_app`) and the **React Frontend** (`FootballGames`), adhering strictly to **Clean Architecture** and **SOLID Principles**, with full **Arabic and English** translations.

---

## 1. Architectural Philosophy & SOLID Alignment

### Clean Architecture Layers
1. **Core / Domain Layer**:
   - Framework-independent domain `Failure`s and `AppError`s with strongly typed `AppErrorCode`s.
   - Domain layer NEVER depends on UI widgets, contexts, or network client packages.
2. **Data Layer**:
   - Centralized network and exception mappers (`ErrorHandler` / `ApiErrorParser`) that convert transport exceptions (Dio, Fetch, HTTP status codes, socket drops, server payloads) into Domain Failures.
3. **Presentation Layer**:
   - A dedicated `ErrorPresenter` / `FailureMessageMapper` that takes a domain `Failure` / `AppError`, queries the active `i18n` localization system (English or Arabic), and formats user-facing feedback (SnackBars, Dialogs, Toasts, Form field errors).

### SOLID Principles Applied
- **Single Responsibility (SRP)**:
  - Error Parsing (extracting HTTP / transport info) is decoupled from Error Representation (Domain Failures), which in turn is decoupled from Error Localization and Error Display (Toasts/SnackBars).
- **Open/Closed (OCP)**:
  - New error codes or game-specific failures can be added without modifying the existing error dispatching infrastructure.
- **Liskov Substitution (LSP)**:
  - Any subtype of `Failure` or `AppError` can be consumed by any failure handler, logger, or presenter interchangeably.
- **Interface Segregation (ISP)**:
  - Focused, lean interfaces (`IErrorHandler`, `IErrorParser`, `IErrorPresenter`).
- **Dependency Inversion (DIP)**:
  - Blocs, UI components, and RTK Query middleware depend on abstract `Failure` / `AppError` contracts rather than raw Dio or Fetch objects.

---

## 2. Technical Design & Implementation Details

### A. Flutter Mobile App (`football_games_app`)

1. **Domain / Core Error Layer**:
   - `lib/core/error/error_code.dart`:
     - Enum `AppErrorCode`:
       - Network: `networkError`, `connectionTimeout`, `sendTimeout`, `receiveTimeout`, `connectionCancelled`
       - HTTP: `badRequest`, `unauthorized`, `forbidden`, `notFound`, `conflict`, `validationError`, `tooManyRequests`, `serverError`, `badGateway`, `serviceUnavailable`
       - Cache: `cacheError`, `cacheNotFound`
       - Game/Domain: `roomNotFound`, `roomFull`, `gameAlreadyStarted`, `invalidAction`, `sessionExpired`
       - Fallback: `unexpected`
   - `lib/core/error/failures.dart`:
     - Base `Failure` with `code`, `defaultMessage`, `statusCode`, `validationErrors`.
     - Concrete subclasses: `NetworkFailure`, `TimeoutFailure`, `AuthFailure`, `ForbiddenFailure`, `NotFoundFailure`, `ValidationFailure`, `ServerFailure`, `RateLimitFailure`, `GameFailure`, `UnexpectedFailure`.
   - `lib/core/error/exceptions.dart`:
     - Base `AppException` and typed exceptions (`ServerException`, `NetworkException`, `AuthException`, `ValidationException`).

2. **Data Layer (`IErrorHandler`)**:
   - `lib/core/network/error_handler.dart`:
     - `IErrorHandler`: `Failure handle(dynamic error);`
     - `DioErrorHandler implements IErrorHandler`:
       - Maps `DioException` types and HTTP status codes into typed `Failure`s.
       - Extracts Laravel validation error arrays `errors: { field: [...] }`.

3. **Presentation & Localization**:
   - `lib/core/error/failure_presenter.dart`:
     - Extension on `BuildContext`:
       - `String getFailureMessage(Failure failure)`
       - `void showErrorSnackBar(Failure failure)`
       - `void showErrorDialog(Failure failure)`
     - Uses `context.l10n` to translate `failure.code` into Arabic or English.
   - Update `app_en.arb` and `app_ar.arb` with all error keys (`errorNetwork`, `errorTimeout`, `errorUnauthorized`, `errorForbidden`, `errorNotFound`, `errorValidation`, `errorServer`, `errorUnexpected`, etc.).

---

## 2. React Frontend (`FootballGames`)

1. **Core Error Model**:
   - `resources/js/types/errors/AppError.ts`:
     - Enum `AppErrorCode`.
     - Class `AppError extends Error` with `code`, `statusCode`, `translationKey`, `validationErrors`, `details`.
     - Derived typed errors: `NetworkError`, `AuthError`, `ForbiddenError`, `NotFoundError`, `ValidationError`, `ServerError`, `RateLimitError`, `UnexpectedError`.

2. **Service Layer**:
   - `resources/js/services/error/errorHandler.ts`:
     - `parseApiError(error: unknown): AppError`:
       - Translates RTK Query `FetchBaseQueryError` (`FETCH_ERROR`, `PARSING_ERROR`, `TIMEOUT_ERROR`, status `401`, `403`, `404`, `422`, `429`, `500`) into normalized `AppError`.
   - `resources/js/services/error/errorPresenter.ts`:
     - `formatErrorMessage(error: AppError): string` (queries `i18n.t(...)` in active language).
     - `showErrorToast(error: unknown): void` (uses `showToast.error` with translated text and field errors).

3. **RTK Query Middleware Integration**:
   - Update `resources/js/middleware/rtkQueryErrorLogger.ts`:
     - Replace raw toast calls with `showErrorToast(action.payload)` for fully translated, consistent toasts across all API queries and mutations.

4. **Translations**:
   - Add `"errors"` section in `resources/js/i18n/locales/en.json` and `resources/js/i18n/locales/ar.json` matching all `AppErrorCode` keys.

---

## 3. Implementation Steps

### Phase 1: Flutter App Centralized Error Architecture
- [x] 1.1 Create `lib/core/error/error_code.dart` with comprehensive `AppErrorCode` enum.
- [x] 1.2 Refactor `lib/core/error/failures.dart` with `AppErrorCode`, `statusCode`, and `validationErrors`.
- [x] 1.3 Refactor `lib/core/error/exceptions.dart` to align with failure codes.
- [x] 1.4 Create `lib/core/network/error_handler.dart` (`DioErrorHandler`) to map `DioException` and HTTP statuses to domain `Failure`s.
- [x] 1.5 Add error message translation keys to `lib/l10n/app_en.arb` and `lib/l10n/app_ar.arb`.
- [x] 1.6 Run `flutter gen-l10n` to regenerate `AppLocalizations`.
- [x] 1.7 Create `lib/core/error/failure_presenter.dart` providing `context.getFailureMessage(failure)` and `context.showErrorSnackBar(failure)`.
- [x] 1.8 Update tests in `test/unit/` to verify error mapping and localization.

### Phase 2: React Frontend Centralized Error Architecture
- [x] 2.1 Create `resources/js/types/errors/AppError.ts` defining `AppErrorCode` and `AppError` class hierarchy.
- [x] 2.2 Create `resources/js/services/error/errorHandler.ts` to parse RTK Query, Fetch, and Axios errors.
- [x] 2.3 Create `resources/js/services/error/errorPresenter.ts` to format localized messages via `i18next` and show styled toasts.
- [x] 2.4 Add complete `"errors"` translations to `resources/js/i18n/locales/en.json` and `resources/js/i18n/locales/ar.json`.
- [x] 2.5 Refactor `resources/js/middleware/rtkQueryErrorLogger.ts` to use `showErrorToast`.
- [x] 2.6 Verify frontend build (`npm run build`).

### Phase 3: Verification & Cross-Layer Validation
- [x] 3.1 Run `flutter test` and `flutter analyze` in `football_games_app`.
- [x] 3.2 Run `npm run build` in `FootballGames`.
- [x] 3.3 Verify error translations in both Arabic and English.
