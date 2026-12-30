import { cn } from '@/utils';
import { Container } from './Container';

/**
 * PageHeader — top section for interior pages (About, News, etc.).
 * Displays the page title and optional subtitle with a gold accent bar.
 *
 * @example
 *   <PageHeader title={t('about.title')} subtitle={t('about.subtitle')} />
 */
export function PageHeader({ title, subtitle, className, children }) {
  return (
    <div
      className={cn(
        'pt-32 pb-16 bg-[var(--color-surface)]',
        'border-b border-[var(--color-border)]',
        className
      )}
    >
      <Container size="narrow">
        {/* Gold accent bar */}
        <div className="w-10 h-1 bg-gold-500 rounded-full mb-6" aria-hidden="true" />

        <h1 className="text-4xl md:text-5xl font-bold text-[var(--color-text-primary)] mb-4">
          {title}
        </h1>

        {subtitle && (
          <p className="text-lg text-[var(--color-text-secondary)] leading-relaxed">
            {subtitle}
          </p>
        )}

        {children}
      </Container>
    </div>
  );
}
