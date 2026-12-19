import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, User, Newspaper } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { useSiteContent } from '@/contexts/SiteContentContext';
import { Section, Container, Badge, Button, Card, CardBody } from '@/components/ui';
import { formatDate } from '@/utils/formatDate';

export default function NewsDetailPage() {
  const { slug } = useParams();
  const { t, language } = useTranslation();
  const { news } = useSiteContent();

  const article = news.items.find((n) => n.slug === slug);

  const getCategoryLabel = (catId) => {
    const found = news.categories.find((c) => c.id === catId);
    if (found) return language === 'id' ? found.labelId : found.labelEn;
    return catId;
  };

  if (!article) {
    return (
      <Section background="default" className="pt-32">
        <Container size="narrow" className="text-center py-16">
          <div className="w-14 h-14 rounded-2xl bg-[var(--color-surface)] border border-[var(--color-border)] flex items-center justify-center mx-auto mb-5">
            <Newspaper size={26} className="text-[var(--color-text-muted)]" aria-hidden="true" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-[var(--color-text-primary)] mb-3">
            {t('news.notFoundTitle')}
          </h1>
          <p className="text-[var(--color-text-secondary)] mb-8">
            {t('news.notFoundDesc')}
          </p>
          <Button as={Link} to="/news" variant="primary" size="md">
            <ArrowLeft size={16} aria-hidden="true" />
            {t('news.backToNews')}
          </Button>
        </Container>
      </Section>
    );
  }

  const title   = language === 'id' ? article.titleId   : (article.titleEn || article.titleId);
  const excerpt = language === 'id' ? article.excerptId : (article.excerptEn || article.excerptId);
  const content = language === 'id'
    ? (article.contentId || article.excerptId)
    : (article.contentEn || article.contentId || article.excerptEn || article.excerptId);
  const author  = language === 'id' ? article.authorId  : (article.authorEn || article.authorId);
  const alt     = language === 'id' ? article.imageAltId : (article.imageAltEn || title);

  const related = news.items
    .filter((n) => n.id !== article.id)
    .slice(0, 3);

  const paragraphs = String(content || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <>
      <div className="pt-28 pb-10 bg-[var(--color-surface)] border-b border-[var(--color-border)]">
        <Container size="narrow">
          <Link
            to="/news"
            className="inline-flex items-center gap-2 text-sm text-[var(--color-text-muted)] hover:text-gold-500 transition-colors mb-6"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            {t('news.backToNews')}
          </Link>

          <div className="mb-4">
            <Badge variant="gold">{getCategoryLabel(article.category)}</Badge>
          </div>

          <h1 className="text-3xl md:text-4xl font-bold text-[var(--color-text-primary)] leading-tight mb-5">
            {title}
          </h1>

          <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--color-text-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={14} className="text-gold-500" aria-hidden="true" />
              <time dateTime={article.date}>{formatDate(article.date, language)}</time>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <User size={14} className="text-gold-500" aria-hidden="true" />
              <span>{author}</span>
            </span>
          </div>
        </Container>
      </div>

      <Section background="default">
        <Container size="narrow">
          {article.image && (
            <div className="mb-8 overflow-hidden rounded-2xl border border-[var(--color-border)]">
              <img
                src={article.image}
                alt={alt}
                className="w-full max-h-[480px] object-cover"
              />
            </div>
          )}

          {excerpt && content !== excerpt && (
            <p className="text-lg font-medium text-[var(--color-text-primary)] leading-relaxed mb-6 pb-6 border-b border-[var(--color-border)]">
              {excerpt}
            </p>
          )}

          <div className="space-y-4 text-[var(--color-text-secondary)] leading-relaxed text-base">
            {paragraphs.length > 0 ? (
              paragraphs.map((para, idx) => (
                <p key={idx} className="whitespace-pre-line">{para}</p>
              ))
            ) : (
              <p>{excerpt}</p>
            )}
          </div>

          {related.length > 0 && (
            <div className="mt-16 pt-10 border-t border-[var(--color-border)]">
              <h2 className="text-lg font-bold text-[var(--color-text-primary)] mb-6">
                {t('home.news.title')}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {related.map((item) => (
                  <Link key={item.id} to={`/news/${item.slug}`}>
                    <Card hoverable className="h-full">
                      <CardBody className="p-4 flex flex-col gap-2">
                        <span className="text-xs text-gold-500 font-medium">
                          {getCategoryLabel(item.category)}
                        </span>
                        <h3 className="text-sm font-semibold text-[var(--color-text-primary)] line-clamp-2">
                          {language === 'id' ? item.titleId : (item.titleEn || item.titleId)}
                        </h3>
                        <span className="text-xs text-[var(--color-text-muted)] mt-auto">
                          {formatDate(item.date, language)}
                        </span>
                      </CardBody>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </Container>
      </Section>
    </>
  );
}
