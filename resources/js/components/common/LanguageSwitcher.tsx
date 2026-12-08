import React from 'react';
import { useTranslation } from 'react-i18next';

interface LanguageSwitcherProps {
  className?: string;
  variant?: 'button' | 'dropdown' | 'pill';
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  className = '',
  variant = 'button',
}) => {
  const { i18n, t } = useTranslation();
  const currentLang = i18n.language || 'en';
  const isArabic = currentLang.startsWith('ar');

  const toggleLanguage = () => {
    const nextLang = isArabic ? 'en' : 'ar';
    i18n.changeLanguage(nextLang);
  };

  if (variant === 'pill') {
    return (
      <div className={`inline-flex items-center p-1 rounded-xl bg-surface-container-high/60 border border-white/10 ${className}`}>
        <button
          type="button"
          onClick={() => i18n.changeLanguage('en')}
          className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${
            !isArabic
              ? 'bg-primary text-on-primary shadow-sm'
              : 'text-on-surface-variant hover:text-white'
          }`}
        >
          EN
        </button>
        <button
          type="button"
          onClick={() => i18n.changeLanguage('ar')}
          className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all font-sans ${
            isArabic
              ? 'bg-primary text-on-primary shadow-sm'
              : 'text-on-surface-variant hover:text-white'
          }`}
        >
          عربي
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleLanguage}
      title={isArabic ? 'Switch to English' : 'التحويل إلى العربية'}
      aria-label="Toggle Language"
      className={`relative inline-flex items-center justify-center gap-1.5 h-10 px-3 rounded-xl border border-gray-200 dark:border-white/10 bg-white/80 dark:bg-surface-container-high/60 text-gray-700 dark:text-on-surface hover:bg-gray-100 dark:hover:bg-white/10 transition-all text-xs font-bold tracking-wider backdrop-blur-md shadow-xs ${className}`}
    >
      <span className="material-symbols-outlined text-[18px] text-primary">
        translate
      </span>
      <span>{isArabic ? 'English' : 'العربية'}</span>
    </button>
  );
};

export default LanguageSwitcher;

