import i18n from '@/i18n';
import { AppError } from '@/types/errors/AppError';
import { parseApiError } from './errorHandler';
import { showToast } from '@/utils/toast';

export interface IErrorPresenter {
  getLocalizedMessage(error: AppError): string;
  showErrorToast(error: unknown): void;
}

export class ErrorPresenter implements IErrorPresenter {
  getLocalizedMessage(error: AppError): string {
    // If validation error with field errors, extract the first message
    if (error.validationErrors && Object.keys(error.validationErrors).length > 0) {
      const firstKey = Object.keys(error.validationErrors)[0];
      const fieldMessages = error.validationErrors[firstKey];
      if (Array.isArray(fieldMessages) && fieldMessages.length > 0) {
        return fieldMessages[0];
      }
    }

    // Try i18n translation key
    const translated = i18n.t(error.translationKey, { defaultValue: error.message });
    return translated || error.message;
  }

  showErrorToast(rawError: unknown): void {
    const error = parseApiError(rawError);

    // Skip toast on 401 if silent auth retry or sign-in handles it
    if (error.statusCode === 401) {
      return;
    }

    const title = i18n.t('common.error', { defaultValue: 'Error' });
    const description = this.getLocalizedMessage(error);

    showToast.error(title, description);
  }
}

export const defaultErrorPresenter = new ErrorPresenter();
export const getLocalizedErrorMessage = (error: unknown): string => {
  const appError = parseApiError(error);
  return defaultErrorPresenter.getLocalizedMessage(appError);
};
export const showErrorToast = (error: unknown): void => {
  defaultErrorPresenter.showErrorToast(error);
};

