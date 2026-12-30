import { useEffect, useState } from 'react';

/**
 * useMediaQuery — returns true when the given CSS media query matches.
 *
 * @param {string} query - CSS media query string
 * @returns {boolean}
 *
 * @example
 *   const isMobile = useMediaQuery('(max-width: 767px)');
 *   const prefersDark = useMediaQuery('(prefers-color-scheme: dark)');
 */
export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => {
    // SSR-safe guard
    if (typeof window === 'undefined') return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    const media = window.matchMedia(query);
    const listener = (event) => setMatches(event.matches);

    media.addEventListener('change', listener);
    setMatches(media.matches);

    return () => media.removeEventListener('change', listener);
  }, [query]);

  return matches;
}
