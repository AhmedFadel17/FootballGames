export enum AppErrorCode {
  NETWORK_ERROR = 'errors.networkError',
  TIMEOUT_ERROR = 'errors.timeoutError',
  UNAUTHORIZED = 'errors.unauthorized',
  FORBIDDEN = 'errors.forbidden',
  NOT_FOUND = 'errors.notFound',
  VALIDATION_ERROR = 'errors.validationError',
  RATE_LIMITED = 'errors.rateLimit',
  SERVER_ERROR = 'errors.serverError',
  SERVICE_UNAVAILABLE = 'errors.serviceUnavailable',
  UNEXPECTED_ERROR = 'errors.unexpected',
  ROOM_NOT_FOUND = 'errors.roomNotFound',
  ROOM_FULL = 'errors.roomFull',
  GAME_ALREADY_STARTED = 'errors.gameAlreadyStarted',
}

export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly statusCode?: number;
  readonly translationKey: string;
  readonly validationErrors?: Record<string, string[]>;
  readonly details?: unknown;

  constructor(params: {
    code: AppErrorCode;
    defaultMessage: string;
    statusCode?: number;
    translationKey?: string;
    validationErrors?: Record<string, string[]>;
    details?: unknown;
  }) {
    super(params.defaultMessage);
    this.name = 'AppError';
    this.code = params.code;
    this.statusCode = params.statusCode;
    this.translationKey = params.translationKey || params.code;
    this.validationErrors = params.validationErrors;
    this.details = params.details;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class NetworkError extends AppError {
  constructor(defaultMessage = 'No internet connection. Please check your network.') {
    super({
      code: AppErrorCode.NETWORK_ERROR,
      defaultMessage,
      translationKey: AppErrorCode.NETWORK_ERROR,
    });
    this.name = 'NetworkError';
  }
}

export class TimeoutError extends AppError {
  constructor(defaultMessage = 'Connection timed out. Please try again.') {
    super({
      code: AppErrorCode.TIMEOUT_ERROR,
      defaultMessage,
      translationKey: AppErrorCode.TIMEOUT_ERROR,
    });
    this.name = 'TimeoutError';
  }
}

export class AuthError extends AppError {
  constructor(defaultMessage = 'Authentication required. Please login again.', statusCode = 401) {
    super({
      code: AppErrorCode.UNAUTHORIZED,
      defaultMessage,
      statusCode,
      translationKey: AppErrorCode.UNAUTHORIZED,
    });
    this.name = 'AuthError';
  }
}

export class ForbiddenError extends AppError {
  constructor(defaultMessage = 'You do not have permission to perform this action.', statusCode = 403) {
    super({
      code: AppErrorCode.FORBIDDEN,
      defaultMessage,
      statusCode,
      translationKey: AppErrorCode.FORBIDDEN,
    });
    this.name = 'ForbiddenError';
  }
}

export class NotFoundError extends AppError {
  constructor(defaultMessage = 'The requested resource was not found.', statusCode = 404) {
    super({
      code: AppErrorCode.NOT_FOUND,
      defaultMessage,
      statusCode,
      translationKey: AppErrorCode.NOT_FOUND,
    });
    this.name = 'NotFoundError';
  }
}

export class ValidationError extends AppError {
  constructor(validationErrors?: Record<string, string[]>, defaultMessage = 'Validation failed for submitted data.') {
    super({
      code: AppErrorCode.VALIDATION_ERROR,
      defaultMessage,
      statusCode: 422,
      translationKey: AppErrorCode.VALIDATION_ERROR,
      validationErrors,
    });
    this.name = 'ValidationError';
  }
}

export class ServerError extends AppError {
  constructor(defaultMessage = 'Internal server error occurred.', statusCode = 500) {
    super({
      code: AppErrorCode.SERVER_ERROR,
      defaultMessage,
      statusCode,
      translationKey: AppErrorCode.SERVER_ERROR,
    });
    this.name = 'ServerError';
  }
}

export class RateLimitError extends AppError {
  constructor(defaultMessage = 'Too many requests. Please slow down and try again later.') {
    super({
      code: AppErrorCode.RATE_LIMITED,
      defaultMessage,
      statusCode: 429,
      translationKey: AppErrorCode.RATE_LIMITED,
    });
    this.name = 'RateLimitError';
  }
}

export class UnexpectedError extends AppError {
  constructor(defaultMessage = 'An unexpected error occurred. Please try again.') {
    super({
      code: AppErrorCode.UNEXPECTED_ERROR,
      defaultMessage,
      translationKey: AppErrorCode.UNEXPECTED_ERROR,
    });
    this.name = 'UnexpectedError';
  }
}

