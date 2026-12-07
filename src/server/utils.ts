import {
  getCookie,
  getRequestHeaders,
  setCookie,
} from '@tanstack/react-start/server';

import {
  AVAILABLE_LANGUAGES,
  DEFAULT_LANGUAGE_KEY,
} from '@/lib/i18n/constants';

/**
 * Retrieves the user's language preference.
 *
 * @param {string} [input] - Optional input language key. If not provided, the function will attempt to retrieve the language from a cookie named 'i18next'.
 * @returns {string} - Returns the language key if it is available in the list of supported languages. Otherwise, returns the default language key.
 */
export const getUserLanguage = (input?: string) => {
  // Keep the first language, without its region: `en-US,fr` gives `en`
  const value =
    input ??
    getCookie('i18next') ??
    getRequestHeaders().get('accept-language')?.split(',')[0]?.split('-')[0];

  const language =
    AVAILABLE_LANGUAGES.find((l) => l.key === value)?.key ??
    DEFAULT_LANGUAGE_KEY;

  setCookie('i18next', language);

  return language;
};
