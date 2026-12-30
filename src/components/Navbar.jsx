/**
 * ===========================================================
 * FILE PURPOSE
 * ===========================================================
 *
 * This file renders the top navigation bar.
 *
 * You do NOT need to edit this file for most changes.
 * Instead edit:
 *   - src/constants/navigation.js  → to add, remove, or rename menu items
 *   - src/assets/                  → to replace the logo (PMVMJ.gif)
 *   - src/locales/id.json          → to change menu label text (Indonesian)
 *   - src/locales/en.json          → to change menu label text (English)
 *
 * Only edit this file if you need to change the navbar's
 * visual structure, behavior, or add new controls.
 *
 * Features:
 *   - Transparent on top → white text (always readable over dark hero)
 *   - Solid background when scrolled → adaptive text via CSS variables (light/dark mode)
 *   - Language toggle (ID / EN)
 *   - Dark/light mode toggle
 *   - Responsive mobile drawer menu
 *   - Keyboard accessible
 *
 * Last updated: Phase 3
 *
 * ===========================================================
 */

import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Sun, Moon, Globe } from 'lucide-react';
import { useTheme }          from '@/contexts/ThemeContext';
import { useLanguage }       from '@/contexts/LanguageContext';
import { useTranslation }    from '@/hooks/useTranslation';
import { useScrollPosition } from '@/hooks/useScrollPosition';
import { useMemberAuth }     from '@/contexts/MemberAuthContext';
import { useHeroContext }    from '@/contexts/HeroContext';
import { cn }                from '@/utils';
import logoGif               from '@/assets/PMVMJ.gif';
import { NAV_LINKS }         from '@/constants/navigation';

export function Navbar() {
  const { isDark, toggleTheme }      = useTheme();
  const { language, toggleLanguage } = useLanguage();
  const { t }                        = useTranslation();
  const { isScrolled }               = useScrollPosition();
  const { member, isLoggedIn }       = useMemberAuth();
  const { heroBrightness }           = useHeroContext();
  const location                     = useLocation();

  const greetName = isLoggedIn && member?.name
    ? member.name.split(' ')[0]
    : 'Kalyanamitta';

  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  // ── Adaptive text & surface colors ──────────────────────────────────────────
  //
  // Saat navbar TRANSPARAN (di paling atas halaman, !isScrolled):
  //   - Di HomePage (/): warna teks adaptif mengikuti brightness hero di belakang
  //     ('dark' -> teks putih, 'light' -> teks hitam/gelap).
  //   - Di halaman dalam (/about, /news, /events, /gallery, /contact, dll):
  //     latar adalah PageHeader sesuai tema -> Light Mode teks hitam, Dark Mode teks putih.
  //
  // Saat navbar SOLID (sudah scroll, isScrolled):
  //   Navbar memakai latar frosted sesuai tema (bg-white/95 di Light Mode,
  //   bg-neutral-950/95 di Dark Mode) dengan teks hitam di Light Mode & putih di Dark Mode.
  //
  const isHomePage = location.pathname === '/';
  const useLightText = isScrolled
    ? isDark
    : isHomePage
      ? heroBrightness === 'dark'
      : isDark;

  const headerSurface = isScrolled
    ? cn(
        'backdrop-blur-md border-b border-[var(--color-border)] shadow-soft',
        isDark ? 'bg-[#0C0C0F]/95' : 'bg-[#F4F4F5]/96'
      )
    : 'bg-transparent';

  const textPrimary   = useLightText ? 'text-white'      : 'text-zinc-900';
  const textSecondary = useLightText ? 'text-white/85'   : 'text-zinc-600';
  const textMuted     = useLightText ? 'text-white/65'   : 'text-zinc-400';
  const hoverText     = useLightText ? 'hover:text-white' : 'hover:text-zinc-900';
  const hoverBg       = useLightText
    ? (isScrolled ? 'hover:bg-white/10' : 'hover:bg-white/12')
    : (isScrolled ? 'hover:bg-zinc-200/80' : 'hover:bg-black/8');
  const activeText    = useLightText ? 'text-gold-400'   : 'text-gold-600';
  const activeBg      = useLightText
    ? (isScrolled ? 'bg-gold-400/15' : 'bg-white/12')
    : (isScrolled ? 'bg-gold-600/10' : 'bg-black/8');
  const heroShadow    = useLightText && !isScrolled ? '[text-shadow:0_1px_4px_rgba(0,0,0,0.55)]' : '';

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        headerSurface,
        heroShadow
      )}
      role="banner"
    >
      <nav
        className="container-page flex items-center justify-between h-16"
        aria-label="Main navigation"
      >
        {/* ── Logo ── */}
        <Link
          to="/"
          className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 rounded-lg"
          aria-label="PMVMJ — Kembali ke Beranda"
        >
          <img src={logoGif} alt="Logo PMVMJ" className="h-9 w-auto object-contain" />
          <span className={cn(
            'font-bold text-lg tracking-tight transition-colors duration-300',
            textPrimary
          )}>
            PMVMJ
          </span>
        </Link>

        {/* ── Nav links — desktop ── */}
        <ul className="hidden md:flex items-center gap-1" role="list">
          {NAV_LINKS.map(({ to, labelKey, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'px-3.5 py-2 rounded-lg text-sm font-medium transition-colors duration-150',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400',
                    isActive
                      ? cn(activeText, activeBg)
                      : cn(textSecondary, hoverText, hoverBg)
                  )
                }
              >
                {t(labelKey)}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* ── Controls — desktop ── */}
        <div className="hidden md:flex items-center gap-1.5">
          {/* Greeting */}
          <span className={cn('text-sm mr-1 transition-colors duration-300', textSecondary)}>
            Hi,{' '}
            <span className={cn(
              'font-semibold transition-colors duration-300',
              isLoggedIn ? activeText : textPrimary
            )}>
              {greetName}
            </span>
            {isLoggedIn && (
              <Link
                to="/dashboard"
                className={cn(
                  'ml-2 text-xs transition-colors',
                  useLightText ? 'hover:text-gold-400' : 'hover:text-gold-600',
                  textMuted
                )}
              >
                (Portal)
              </Link>
            )}
          </span>

          {/* Language toggle */}
          <button
            onClick={toggleLanguage}
            aria-label={t('language.switch')}
            title={t('language.switch')}
            className={cn(
              'flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium',
              'transition-colors duration-150',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400',
              textSecondary, hoverText, hoverBg
            )}
          >
            <Globe size={15} aria-hidden="true" />
            <span className="uppercase tracking-wide text-xs">
              {language === 'id' ? 'EN' : 'ID'}
            </span>
          </button>

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            aria-label={isDark ? t('theme.toggleLight') : t('theme.toggleDark')}
            title={isDark ? t('theme.toggleLight') : t('theme.toggleDark')}
            className={cn(
              'p-2 rounded-lg transition-colors duration-150',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400',
              textSecondary, hoverText, hoverBg
            )}
          >
            {isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
          </button>
        </div>

        {/* ── Controls — mobile ── */}
        <div className="flex md:hidden items-center gap-1">
          <button
            onClick={toggleLanguage}
            aria-label={t('language.switch')}
            className={cn(
              'flex items-center gap-1 px-2.5 py-2 rounded-lg text-sm font-medium',
              'transition-colors duration-150',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400',
              textSecondary, hoverBg
            )}
          >
            <Globe size={15} aria-hidden="true" />
            <span className="uppercase text-xs">{language === 'id' ? 'EN' : 'ID'}</span>
          </button>

          <button
            onClick={toggleTheme}
            aria-label={isDark ? t('theme.toggleLight') : t('theme.toggleDark')}
            className={cn(
              'p-2 rounded-lg transition-colors duration-150',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400',
              textSecondary, hoverBg
            )}
          >
            {isDark ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
          </button>

          <button
            onClick={() => setMobileOpen((p) => !p)}
            aria-label={mobileOpen ? t('nav.closeMenu') : t('nav.openMenu')}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            className={cn(
              'p-2 rounded-lg transition-colors duration-150',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400',
              textSecondary, hoverBg
            )}
          >
            {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </nav>

      {/* ── Mobile drawer ──────────────────────────────────────────────────────
          Drawer selalu solid background — tidak pernah transparan.
          Warna teks di dalam drawer tetap mengikuti CSS variable tema. */}
      <div
        id="mobile-menu"
        aria-hidden={!mobileOpen}
        className={cn(
          'md:hidden overflow-hidden transition-all duration-300 ease-in-out',
          'bg-[#F4F4F5]/96 dark:bg-[#0C0C0F]/95 backdrop-blur-md border-b border-[var(--color-border)]',
          mobileOpen ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'
        )}
      >
        <ul className="container-page py-4 flex flex-col gap-1" role="list">
          {/* Greeting — mobile */}
          <li className="px-4 py-2 border-b border-[var(--color-border)] mb-1">
            <p className="text-sm text-[var(--color-text-secondary)]">
              Hi,{' '}
              <span className={cn(
                'font-semibold',
                isLoggedIn ? 'text-gold-500' : 'text-[var(--color-text-primary)]'
              )}>
                {greetName}
              </span>
              {isLoggedIn && (
                <Link
                  to="/dashboard"
                  className="ml-2 text-xs text-[var(--color-text-muted)] hover:text-gold-500 transition-colors"
                >
                  — Portal Anggota
                </Link>
              )}
            </p>
          </li>

          {NAV_LINKS.map(({ to, labelKey, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'block px-4 py-3 rounded-xl text-base font-medium transition-colors duration-150',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400',
                    isActive
                      ? 'text-gold-500 bg-[var(--color-accent-subtle)]'
                      : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface)]'
                  )
                }
              >
                {t(labelKey)}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
