/**
 * ===========================================================
 * FILE PURPOSE
 * ===========================================================
 *
 * This file renders the site-wide footer.
 *
 * You do NOT need to edit this file for most changes.
 * Instead edit:
 *   - src/config/site.js           → to change organization info, social media links
 *   - src/constants/navigation.js  → to change the Quick Links column
 *   - src/assets/PMVMJ.gif         → to replace the logo
 *   - src/locales/id.json & en.json → to change "Follow Us", copyright text, etc.
 *
 * Only edit this file if you need to change the footer's
 * layout or add new columns.
 *
 * Layout (4-column grid on desktop):
 *   Col 1-2: Brand (logo, description, slogan, social icons)
 *   Col 3:   Quick Links (from navigation.js)
 *   Col 4:   Follow Us (from site.js SOCIAL_LINKS)
 *
 * Last updated: Phase 3
 *
 * ===========================================================
 */

import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { Container } from '@/components/ui';
import { cn } from '@/utils';
import logoGif from '@/assets/PMVMJ.gif';
// ─── Navigasi & konfigurasi situs dikelola di file terpisah ──────────────────
import { NAV_LINKS } from '@/constants/navigation';
import { SOCIAL_LINKS, ORGANIZATION } from '@/config/site';

/**
 * Footer — footer situs PMVMJ.
 *
 * Daftar menu  → src/constants/navigation.js
 * Social links → src/config/site.js  (SOCIAL_LINKS)
 * Info org     → src/config/site.js  (ORGANIZATION)
 */
export function Footer() {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();

  return (
    <footer
      className="bg-[var(--color-surface)] border-t border-[var(--color-border)]"
      role="contentinfo"
    >
      <Container>
        {/* Grid utama */}
        <div className="py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* ── Kolom brand (2 kolom di lg) ── */}
          <div className="sm:col-span-2 lg:col-span-2">
            <Link
              to="/"
              className="inline-flex items-center gap-3 mb-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 rounded-lg"
              aria-label="PMVMJ — Kembali ke Beranda"
            >
              <img src={logoGif} alt="Logo PMVMJ" className="h-10 w-auto object-contain" />
              <div>
                <span className="font-bold text-[var(--color-text-primary)] text-lg leading-tight block">
                  {ORGANIZATION.shortName}
                </span>
                <span className="text-xs text-[var(--color-text-muted)] leading-none">
                  {ORGANIZATION.fullName}
                </span>
              </div>
            </Link>

            <p className="text-sm text-[var(--color-text-muted)] leading-relaxed mb-3 max-w-xs">
              {ORGANIZATION.description}
            </p>

            <p className="text-sm text-gold-500 font-semibold italic mb-6">
              &ldquo;{ORGANIZATION.slogan}&rdquo;
            </p>

            {/* Ikon sosial */}
            <div className="flex gap-3 flex-wrap" aria-label={t('footer.followUs')}>
              {SOCIAL_LINKS.map(({ href, label, icon: Icon, hoverColor }) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className={cn(
                    'w-10 h-10 rounded-xl flex items-center justify-center',
                    'bg-[var(--color-background)] border border-[var(--color-border)]',
                    'text-[var(--color-text-muted)] transition-all duration-200',
                    hoverColor,
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400'
                  )}
                >
                  <Icon size={17} />
                </a>
              ))}
            </div>
          </div>

          {/* ── Tautan cepat ── */}
          <div>
            <h2 className="text-xs font-bold text-[var(--color-text-primary)] uppercase tracking-widest mb-5">
              {t('footer.quickLinks')}
            </h2>
            <ul className="space-y-3" role="list">
              {NAV_LINKS.map(({ to, labelKey }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className={cn(
                      'text-sm text-[var(--color-text-secondary)]',
                      'hover:text-gold-500 transition-colors duration-150',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 rounded'
                    )}
                  >
                    {t(labelKey)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Ikuti Kami ── */}
          <div>
            <h2 className="text-xs font-bold text-[var(--color-text-primary)] uppercase tracking-widest mb-5">
              {t('footer.followUs')}
            </h2>
            <div className="space-y-3">
              {SOCIAL_LINKS.map(({ href, label, icon: Icon }) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className={cn(
                    'flex items-center gap-3 group',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 rounded'
                  )}
                >
                  <Icon
                    size={15}
                    className="text-[var(--color-text-muted)] group-hover:text-gold-500 transition-colors"
                  />
                  <span className="text-sm text-[var(--color-text-secondary)] group-hover:text-gold-500 transition-colors">
                    {label}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="py-5 border-t border-[var(--color-border)] flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-[var(--color-text-muted)]">
            {t('footer.copyright', { year: String(currentYear) })}
          </p>
          <p className="text-xs text-[var(--color-text-muted)] flex items-center gap-1">
            <span>Dibuat dengan</span>
            <Heart size={11} className="text-red-400 fill-red-400" aria-hidden="true" />
            <span>untuk {ORGANIZATION.shortName}</span>
          </p>
        </div>
      </Container>
    </footer>
  );
}
