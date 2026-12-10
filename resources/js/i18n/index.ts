import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import enCommon from './locales/en/common.json';
import enNav from './locales/en/nav.json';
import enAuth from './locales/en/auth.json';
import enMain from './locales/en/main.json';
import enGamesHub from './locales/en/gamesHub.json';
import enGames from './locales/en/games.json';
import enProfile from './locales/en/profile.json';
import enUser from './locales/en/user.json';
import enAdmin from './locales/en/admin.json';
import enAdminSystem from './locales/en/adminSystem.json';
import enValidation from './locales/en/validation.json';
import enErrors from './locales/en/errors.json';

import arCommon from './locales/ar/common.json';
import arNav from './locales/ar/nav.json';
import arAuth from './locales/ar/auth.json';
import arMain from './locales/ar/main.json';
import arGamesHub from './locales/ar/gamesHub.json';
import arGames from './locales/ar/games.json';
import arProfile from './locales/ar/profile.json';
import arUser from './locales/ar/user.json';
import arAdmin from './locales/ar/admin.json';
import arAdminSystem from './locales/ar/adminSystem.json';
import arValidation from './locales/ar/validation.json';
import arErrors from './locales/ar/errors.json';

const STORAGE_KEY = 'app_language';

const savedLanguage = (typeof window !== 'undefined' && localStorage.getItem(STORAGE_KEY)) || 'en';

export const updateHtmlDirection = (lang: string) => {
  if (typeof document !== 'undefined') {
    const isRtl = lang.startsWith('ar');
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    if (isRtl) {
      document.documentElement.classList.add('rtl');
    } else {
      document.documentElement.classList.remove('rtl');
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        translation: {
          common: enCommon,
          nav: enNav,
          auth: enAuth,
          main: enMain,
          gamesHub: enGamesHub,
          games: enGames,
          profile: enProfile,
          user: enUser,
          admin: { ...enAdmin, ...enAdminSystem },
          validation: enValidation,
          errors: enErrors,
        },
      },
      ar: {
        translation: {
          common: arCommon,
          nav: arNav,
          auth: arAuth,
          main: arMain,
          gamesHub: arGamesHub,
          games: arGames,
          profile: arProfile,
          user: arUser,
          admin: { ...arAdmin, ...arAdminSystem },
          validation: arValidation,
          errors: arErrors,
        },
      },
    },
    lng: savedLanguage,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false, // React already escapes values
    },
  });

// Apply initial direction
updateHtmlDirection(savedLanguage);

// Update direction and localStorage whenever language changes
i18n.on('languageChanged', (lng) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, lng);
    updateHtmlDirection(lng);
  }
});

export default i18n;
