import { useCallback } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import id from '@/locales/id.json';
import en from '@/locales/en.json';

const locales = { id, en };

/**
 * useTranslation — returns `t()` and `tArray()` helpers for localized strings/arrays.
 */
export function useTranslation() {
  const { language } = useLanguage();
  const messages = locales[language] ?? locales['id'];

  const resolve = useCallback((key) => {
    return key.split('.').reduce((obj, segment) => {
      return obj && typeof obj === 'object' ? obj[segment] : undefined;
    }, messages);
  }, [messages]);

  const t = useCallback((key, vars = {}) => {
    const value = resolve(key);

    if (typeof value !== 'string') {
      if (import.meta.env.DEV) {
        console.warn(`[i18n] Missing translation key: "${key}" (lang: ${language})`);
      }
      return key;
    }

    return value.replace(/\{\{(\w+)\}\}/g, (_, varName) => {
      return vars[varName] ?? `{{${varName}}}`;
    });
  }, [resolve, language]);

  const tArray = useCallback((key) => {
    const value = resolve(key);
    return Array.isArray(value) ? value : [];
  }, [resolve]);

  return { t, tArray, language };
}
