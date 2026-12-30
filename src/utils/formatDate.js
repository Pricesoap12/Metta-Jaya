/**
 * formatDate — format a date string or Date object for display.
 *
 * Handles ISO date-only strings ('YYYY-MM-DD') in local time so dates
 * never shift backward by one day across timezones.
 *
 * @param {string | Date} date
 * @param {'id' | 'en'} [locale='id']
 * @param {Intl.DateTimeFormatOptions} [options]
 * @returns {string}
 */
export function formatDate(date, locale = 'id', options = {}) {
  if (!date) return '—';

  const defaultOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...options,
  };

  const localeMap = {
    id: 'id-ID',
    en: 'en-US',
  };

  try {
    let parsed;
    if (date instanceof Date) {
      parsed = date;
    } else if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date.trim())) {
      const [y, m, d] = date.trim().split('-').map(Number);
      parsed = new Date(y, m - 1, d);
    } else {
      parsed = new Date(date);
    }

    if (Number.isNaN(parsed.getTime())) {
      return String(date);
    }

    return new Intl.DateTimeFormat(localeMap[locale] ?? 'id-ID', defaultOptions).format(parsed);
  } catch {
    return String(date);
  }
}
