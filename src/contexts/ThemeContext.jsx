import { createContext, useContext, useEffect, useState } from 'react';

// ─── Constants ────────────────────────────────────────────────────────────────

const THEME_STORAGE_KEY = 'pmvmj-theme';
const THEME_DARK  = 'dark';
const THEME_LIGHT = 'light';

// ─── Context ──────────────────────────────────────────────────────────────────

const ThemeContext = createContext(null);

// ─── Provider ─────────────────────────────────────────────────────────────────

/**
 * ThemeProvider — wraps the app and exposes theme state.
 *
 * On mount:
 *  1. Reads saved preference from localStorage.
 *  2. Falls back to the OS-level prefers-color-scheme media query.
 *  3. Applies the 'dark' class to <html> immediately to avoid a flash.
 */
export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    // Read persisted preference
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === THEME_DARK || stored === THEME_LIGHT) return stored;

    // Fall back to OS preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    return prefersDark ? THEME_DARK : THEME_LIGHT;
  });

  // Apply / remove the 'dark' class on <html> whenever theme changes
  useEffect(() => {
    const root = document.documentElement;

    if (theme === THEME_DARK) {
      root.classList.add(THEME_DARK);
    } else {
      root.classList.remove(THEME_DARK);
    }

    // Persist preference
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  // Toggle between light and dark
  const toggleTheme = () => {
    setTheme((prev) => (prev === THEME_DARK ? THEME_LIGHT : THEME_DARK));
  };

  const isDark = theme === THEME_DARK;

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

/**
 * useTheme — consume theme context anywhere in the tree.
 *
 * @returns {{ theme: string, isDark: boolean, toggleTheme: () => void }}
 */
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a <ThemeProvider>');
  }
  return context;
}
