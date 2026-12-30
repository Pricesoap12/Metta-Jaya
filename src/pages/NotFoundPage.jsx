import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { Button, Container } from '@/components/ui';

/**
 * NotFoundPage — 404 error page.
 * Shown when no route matches the current URL.
 */
export default function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-background)]">
      <Container size="narrow" className="text-center py-20">
        {/* Large 404 */}
        <p
          className="text-[10rem] font-bold leading-none text-gradient-gold select-none mb-4"
          aria-hidden="true"
        >
          {t('404.title')}
        </p>

        <h1 className="text-3xl font-bold text-[var(--color-text-primary)] mb-4">
          {t('404.heading')}
        </h1>

        <p className="text-[var(--color-text-secondary)] mb-10 max-w-sm mx-auto">
          {t('404.description')}
        </p>

        <Button as={Link} to="/" variant="primary" size="lg">
          <ArrowLeft size={18} aria-hidden="true" />
          {t('404.backHome')}
        </Button>
      </Container>
    </div>
  );
}
