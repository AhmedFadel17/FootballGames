import { isRejectedWithValue, Middleware } from "@reduxjs/toolkit";
import { showErrorToast } from "@/services/error/errorPresenter";

/**
 * Centralized RTK Query error logger middleware.
 * Intercepts all rejected actions across the application,
 * normalizes them using Clean Architecture error handlers,
 * and presents them localized in the active language (English or Arabic).
 */
export const rtkQueryErrorLogger: Middleware = () => (next) => (action) => {
  if (isRejectedWithValue(action)) {
    showErrorToast(action.payload);
  }

  return next(action);
};
