import {
  AppError,
  AppErrorCode,
  NetworkError,
  TimeoutError,
  AuthError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
  ServerError,
  RateLimitError,
  UnexpectedError,
} from '@/types/errors/AppError';

export interface IErrorParser {
  parse(error: unknown): AppError;
}

export class ApiErrorParser implements IErrorParser {
  parse(error: unknown): AppError {
    if (error instanceof AppError) {
      return error;
    }

    if (!error) {
      return new UnexpectedError();
    }

    // Handle RTK Query FetchBaseQueryError or Axios-like response
    if (typeof error === 'object' && error !== null) {
      const errObj = error as Record<string, any>;

      // Check RTK Query string status codes
      if (errObj.status === 'FETCH_ERROR') {
        return new NetworkError();
      }
      if (errObj.status === 'TIMEOUT_ERROR') {
        return new TimeoutError();
      }
      if (errObj.status === 'PARSING_ERROR') {
        return new ServerError('Invalid response format received from server.');
      }

      // Numeric HTTP status
      const statusCode = typeof errObj.status === 'number'
        ? errObj.status
        : (typeof errObj.statusCode === 'number' ? errObj.statusCode : undefined);

      const data = errObj.data || errObj.response?.data;
      const serverMessage = typeof data?.message === 'string'
        ? data.message
        : (typeof errObj.message === 'string' ? errObj.message : undefined);

      if (statusCode === 401) {
        return new AuthError(serverMessage, 401);
      }
      if (statusCode === 403) {
        return new ForbiddenError(serverMessage, 403);
      }
      if (statusCode === 404) {
        return new NotFoundError(serverMessage, 404);
      }
      if (statusCode === 422) {
        const valErrors = data?.errors as Record<string, string[]> | undefined;
        return new ValidationError(valErrors, serverMessage);
      }
      if (statusCode === 429) {
        return new RateLimitError(serverMessage);
      }
      if (statusCode && statusCode >= 500) {
        return new ServerError(serverMessage, statusCode);
      }

      // Game-specific custom error codes from backend
      if (data?.error_code === 'ROOM_NOT_FOUND') {
        return new AppError({
          code: AppErrorCode.ROOM_NOT_FOUND,
          defaultMessage: serverMessage || 'Room not found.',
          statusCode,
        });
      }
      if (data?.error_code === 'ROOM_FULL') {
        return new AppError({
          code: AppErrorCode.ROOM_FULL,
          defaultMessage: serverMessage || 'Room is already full.',
          statusCode,
        });
      }

      if (serverMessage) {
        return new AppError({
          code: AppErrorCode.UNEXPECTED_ERROR,
          defaultMessage: serverMessage,
          statusCode,
        });
      }
    }

    if (error instanceof Error) {
      return new UnexpectedError(error.message);
    }

    return new UnexpectedError(String(error));
  }
}

export const defaultErrorParser = new ApiErrorParser();
export const parseApiError = (error: unknown): AppError => defaultErrorParser.parse(error);

