/** @type {import('tailwindcss').Config} */
export default {
  // Enable class-based dark mode (controlled via ThemeContext)
  darkMode: 'class',

  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],

  theme: {
    extend: {
      // ─── Color Palette ─────────────────────────────────────────────────
      colors: {
        // Gold/amber — PMVMJ brand identity
        // Diselaraskan dengan Tailwind amber official scale
        gold: {
          50:  '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',  // accent di dark mode
          500: '#f59e0b',
          600: '#d97706',  // accent di light mode
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
          950: '#451a03',
        },

        // Zinc — skala utama (cool gray-blue), referensi shadcn/ui & Vercel Geist
        // Digunakan untuk backgrounds, text, borders di kedua tema
        zinc: {
          50:  '#fafafa',
          100: '#f4f4f5',
          200: '#e4e4e7',
          300: '#d4d4d8',
          400: '#a1a1aa',
          500: '#71717a',
          600: '#52525b',
          700: '#3f3f46',
          800: '#27272a',
          900: '#18181b',
          950: '#09090b',
        },

        // Neutral warm (stone) — dipakai di ACTIVITY_COLORS, VALUE_COLORS, dll.
        // Dipertahankan agar tidak break komponen yang sudah ada
        neutral: {
          50:  '#fafaf9',
          100: '#f5f5f4',
          200: '#e7e5e4',
          300: '#d6d3d1',
          400: '#a8a29e',
          500: '#78716c',
          600: '#57534e',
          700: '#44403c',
          800: '#292524',
          900: '#1c1917',
          950: '#0c0a09',
        },

        // Slate — untuk Section dark variant & komponen yang butuh biru-abu
        slate: {
          50:  '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          800: '#1e293b',
          900: '#0f172a',
          950: '#020617',
        },

        // Semantic tokens — map ke CSS variables untuk theme switching otomatis
        background:        'var(--color-background)',
        surface:           'var(--color-surface)',
        'surface-raised':  'var(--color-surface-raised)',
        'surface-subtle':  'var(--color-surface-subtle)',
        border:            'var(--color-border)',
        'border-subtle':   'var(--color-border-subtle)',
        'text-primary':    'var(--color-text-primary)',
        'text-secondary':  'var(--color-text-secondary)',
        'text-muted':      'var(--color-text-muted)',
        accent:            'var(--color-accent)',
        'accent-hover':    'var(--color-accent-hover)',
        'accent-subtle':   'var(--color-accent-subtle)',
      },

      // ─── Typography ────────────────────────────────────────────────────
      fontFamily: {
        sans: [
          'Inter',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'sans-serif',
        ],
        serif: [
          'Georgia',
          '"Times New Roman"',
          'serif',
        ],
      },

      fontSize: {
        'xs':   ['0.75rem',  { lineHeight: '1rem' }],
        'sm':   ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem',     { lineHeight: '1.75rem' }],
        'lg':   ['1.125rem', { lineHeight: '1.75rem' }],
        'xl':   ['1.25rem',  { lineHeight: '1.75rem' }],
        '2xl':  ['1.5rem',   { lineHeight: '2rem' }],
        '3xl':  ['1.875rem', { lineHeight: '2.25rem' }],
        '4xl':  ['2.25rem',  { lineHeight: '2.5rem' }],
        '5xl':  ['3rem',     { lineHeight: '1.1' }],
        '6xl':  ['3.75rem',  { lineHeight: '1.1' }],
        '7xl':  ['4.5rem',   { lineHeight: '1.05' }],
      },

      // ─── Spacing ───────────────────────────────────────────────────────
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
        '30': '7.5rem',
        '34': '8.5rem',
        '68': '17rem',
        '76': '19rem',
        '84': '21rem',
        '88': '22rem',
        '92': '23rem',
        '100': '25rem',
        '120': '30rem',
      },

      // ─── Max Widths ────────────────────────────────────────────────────
      maxWidth: {
        '8xl': '88rem',
        '9xl': '96rem',
      },

      // ─── Border Radius ─────────────────────────────────────────────────
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },

      // ─── Box Shadow ────────────────────────────────────────────────────
      boxShadow: {
        'soft':    '0 2px 15px -3px rgba(0,0,0,0.06), 0 10px 20px -2px rgba(0,0,0,0.03)',
        'medium':  '0 4px 25px -5px rgba(0,0,0,0.09), 0 10px 30px -5px rgba(0,0,0,0.04)',
        'strong':  '0 20px 60px -10px rgba(0,0,0,0.13)',
        'gold':    '0 4px 20px -2px rgba(232,153,10,0.22)',
        'gold-lg': '0 8px 40px -4px rgba(232,153,10,0.30)',
      },

      // ─── Animation ─────────────────────────────────────────────────────
      transitionDuration: {
        '250': '250ms',
        '350': '350ms',
        '400': '400ms',
      },

      // ─── Screens ───────────────────────────────────────────────────────
      screens: {
        'xs': '375px',
        'sm': '640px',
        'md': '768px',
        'lg': '1024px',
        'xl': '1280px',
        '2xl': '1440px',
        '3xl': '1920px',
      },
    },
  },

  plugins: [],
};
