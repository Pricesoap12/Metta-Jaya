import { createContext, useContext, useState } from 'react';

// ─── Constants ────────────────────────────────────────────────────────────────

const LANG_STORAGE_KEY = 'pmvmj-language';
const LANG_ID = 'id';
const LANG_EN = 'en';
const SUPPORTED_LANGS = [LANG_ID, LANG_EN];

// ─── Context ──────────────────────────────────────────────────────────────────

const LanguageContext = createContext(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

/**
 * LanguageProvider — wraps the app and exposes language state.
 *
 * On mount:
 *  1. Reads saved preference from localStorage.
 *  2. Falls back to Indonesian ('id') as the default language.
 */
export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    const stored = localStorage.getItem(LANG_STORAGE_KEY);
    if (stored && SUPPORTED_LANGS.includes(stored)) return stored;

    // Detect browser language — prefer Indonesian if browser is set to id
    const browserLang = navigator.language?.split('-')[0];
    return browserLang === LANG_EN ? LANG_EN : LANG_ID;
  });

  /**
   * Switch to a specific language.
   * @param {'id' | 'en'} lang
   */
  const setLang = (lang) => {
    if (!SUPPORTED_LANGS.includes(lang)) return;
    setLanguage(lang);
    localStorage.setItem(LANG_STORAGE_KEY, lang);
    // Update <html lang="..."> for accessibility and SEO
    document.documentElement.lang = lang;
  };

  const toggleLanguage = () => {
    setLang(language === LANG_ID ? LANG_EN : LANG_ID);
  };

  const isIndonesian = language === LANG_ID;
  const isEnglish    = language === LANG_EN;

  return (
    <LanguageContext.Provider
      value={{ language, isIndonesian, isEnglish, setLang, toggleLanguage }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

/**
 * useLanguage — consume language context anywhere in the tree.
 *
 * @returns {{
 *   language: 'id' | 'en',
 *   isIndonesian: boolean,
 *   isEnglish: boolean,
 *   setLang: (lang: string) => void,
 *   toggleLanguage: () => void,
 * }}
 */
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a <LanguageProvider>');
  }
  return context;
}
