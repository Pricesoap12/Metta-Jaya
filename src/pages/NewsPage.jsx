import { useState, useMemo, useEffect } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from '@/hooks/useTranslation';
import { useSiteContent } from '@/contexts/SiteContentContext';
import { Section, Container, Card, CardBody, Badge, PageHeader } from '@/components/ui';
import { formatDate } from '@/utils/formatDate';
import { cn } from '@/utils';

const fadeUp = {
  hidden:  { opacity: 0, y: 18 },
  visible: (d = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.45, delay: d, ease: 'easeOut' },
  }),
};

function ImagePlaceholder({ className, label }) {
  return (
    <div
      className={cn(
        'flex items-center justify-center',
        'bg-[var(--color-surface)] border border-dashed border-[var(--color-border)]',
        className
      )}
      role="img"
      aria-label={label}
    >
      <div className="text-center p-4">
        <div className="w-8 h-8 rounded-lg bg-[var(--color-border)] mx-auto mb-2" aria-hidden="true" />
        <p className="text-xs text-[var(--color-text-muted)]">{label}</p>
      </div>
    </div>
  );
}

const ITEMS_PER_PAGE = 6;

export default function NewsPage() {
  const { t, language } = useTranslation();
  const { news } = useSiteContent();

  const [query,          setQuery]    = useState('');
  const [activeCategory, setCategory] = useState('all');
  const [page,           setPage]     = useState(1);

  const getCategoryLabel = (catId) => {
    const found = news.categories.find((c) => c.id === catId);
    if (found) return language === 'id' ? found.labelId : found.labelEn;
    return catId;
  };

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    return news.items.filter((a) => {
      const title   = (language === 'id' ? a.titleId   : (a.titleEn   || a.titleId)).toLowerCase();
      const excerpt = (language === 'id' ? a.excerptId : (a.excerptEn || a.excerptId)).toLowerCase();
      const matchesSearch   = !q || title.includes(q) || excerpt.includes(q);
      const matchesCategory = activeCategory === 'all' || a.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [news.items, query, activeCategory, language]);

  const featuredArticle = news.items.find((a) => a.featured);
  const totalPages      = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const handleCategoryChange = (id) => {
    setCategory(id);
    setPage(1);
  };

  const handleSearchChange = (e) => {
    setQuery(e.target.value);
    setPage(1);
  };

  return (
    <>
      <PageHeader
        title={t('news.title')}
        subtitle={t('news.subtitle')}
      />

      {/* FEATURED ARTICLE */}
      {featuredArticle && (
        <Section background="default">
          <Container>
            <motion.div
              variants={fadeUp} initial="hidden"
              whileInView="visible" viewport={{ once: true }}
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-1 h-6 rounded-full bg-gold-500" aria-hidden="true" />
                <span className="text-sm font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                  {t('news.featured')}
                </span>
              </div>

              <article className="relative rounded-3xl overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)]">
                <div className="grid grid-cols-1 lg:grid-cols-5">
                  <div className="lg:col-span-3 order-2 lg:order-1">
                    {featuredArticle.image
                      ? <img
                          src={featuredArticle.image}
                          alt={(language === 'id' ? featuredArticle.imageAltId : featuredArticle.imageAltEn) || featuredArticle.titleId}
                          className="w-full h-72 lg:h-full object-cover"
                          loading="lazy"
                        />
                      : <ImagePlaceholder
                          className="w-full h-72 lg:h-80"
                          label={t('common.photoPlaceholder')}
                        />
                    }
                  </div>

                  <div className="lg:col-span-2 order-1 lg:order-2 p-8 lg:p-10 flex flex-col justify-center">
                    <Badge variant="gold" className="w-fit mb-4">
                      {getCategoryLabel(featuredArticle.category)}
                    </Badge>

                    <h2 className="text-2xl md:text-3xl font-bold text-[var(--color-text-primary)] mb-4 leading-snug">
                      {language === 'id' ? featuredArticle.titleId : (featuredArticle.titleEn || featuredArticle.titleId)}
                    </h2>

                    <p className="text-[var(--color-text-secondary)] leading-relaxed mb-6 line-clamp-4">
                      {language === 'id' ? featuredArticle.excerptId : (featuredArticle.excerptEn || featuredArticle.excerptId)}
                    </p>

                    <div className="flex items-center gap-4 text-xs text-[var(--color-text-muted)] mb-6">
                      <time dateTime={featuredArticle.date}>
                        {formatDate(featuredArticle.date, language)}
                      </time>
                      <span aria-hidden="true">·</span>
                      <span>{language === 'id' ? featuredArticle.authorId : (featuredArticle.authorEn || featuredArticle.authorId)}</span>
                    </div>

                    <Link
                      to={`/news/${featuredArticle.slug}`}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-gold-500 hover:text-gold-600 transition-colors"
                    >
                      {t('news.readMore')}
                      <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            </motion.div>
          </Container>
        </Section>
      )}

      {/* SEARCH & FILTER BAR */}
      <Section background="alternate" className="!py-6">
        <Container>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            <div className="relative flex-1 max-w-sm">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={handleSearchChange}
                placeholder={t('news.search')}
                aria-label={t('news.search')}
                className={cn(
                  'w-full pl-9 pr-9 py-2.5 rounded-xl text-sm',
                  'bg-[var(--color-background)] border border-[var(--color-border)]',
                  'text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)]',
                  'focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent',
                  'transition-all duration-150'
                )}
              />
              {query && (
                <button
                  onClick={() => { setQuery(''); setPage(1); }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
                  aria-label={t('common.close')}
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="News categories">
              {news.categories.map((cat) => {
                const label    = language === 'id' ? cat.labelId : cat.labelEn;
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => handleCategoryChange(cat.id)}
                    aria-pressed={isActive}
                    className={cn(
                      'px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-150',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400',
                      isActive
                        ? 'bg-gold-500 text-white shadow-gold'
                        : 'bg-[var(--color-background)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-gold-400 hover:text-gold-500'
                    )}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </Container>
      </Section>

      {/* NEWS GRID */}
      <Section background="default">
        <Container>
          {paginated.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                {paginated.map((article, i) => {
                  const title   = language === 'id' ? article.titleId   : (article.titleEn   || article.titleId);
                  const excerpt = language === 'id' ? article.excerptId : (article.excerptEn || article.excerptId);

                  return (
                    <motion.article
                      key={article.id}
                      variants={fadeUp} initial="hidden"
                      whileInView="visible" viewport={{ once: true, margin: '-30px' }}
                      custom={i * 0.07}
                    >
                      <Card hoverable className="h-full flex flex-col overflow-hidden">
                        {article.image
                          ? <img src={article.image} alt={(language === 'id' ? article.imageAltId : article.imageAltEn) || title} className="w-full aspect-video object-cover" loading="lazy" />
                          : <ImagePlaceholder className="w-full aspect-video" label={t('common.photoPlaceholder')} />
                        }

                        <CardBody className="flex flex-col gap-3 flex-1 p-5">
                          <Badge variant="neutral">
                            {getCategoryLabel(article.category)}
                          </Badge>

                          <h3 className="text-base font-semibold text-[var(--color-text-primary)] leading-snug line-clamp-2 flex-1">
                            {title}
                          </h3>

                          <p className="text-sm text-[var(--color-text-muted)] leading-relaxed line-clamp-3">
                            {excerpt}
                          </p>

                          <div className="flex items-center justify-between pt-3 border-t border-[var(--color-border)] mt-auto">
                            <time dateTime={article.date} className="text-xs text-[var(--color-text-muted)]">
                              {formatDate(article.date, language)}
                            </time>
                            <Link
                              to={`/news/${article.slug}`}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-gold-500 hover:text-gold-600 transition-colors"
                              aria-label={`${t('news.readMore')}: ${title}`}
                            >
                              {t('news.readMore')}
                              <ArrowRight size={12} aria-hidden="true" />
                            </Link>
                          </div>
                        </CardBody>
                      </Card>
                    </motion.article>
                  );
                })}
              </div>

              {filtered.length > ITEMS_PER_PAGE && (
                <nav className="flex items-center justify-center gap-2" aria-label="Pagination">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className={cn(
                      'px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150',
                      'border border-[var(--color-border)]',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400',
                      page === 1
                        ? 'opacity-40 cursor-not-allowed bg-[var(--color-surface)] text-[var(--color-text-muted)]'
                        : 'bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-gold-400 hover:text-gold-500'
                    )}
                  >
                    {t('news.pagination.prev')}
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPage(p)}
                      aria-current={p === page ? 'page' : undefined}
                      className={cn(
                        'w-9 h-9 rounded-lg text-sm font-medium transition-all duration-150',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400',
                        p === page
                          ? 'bg-gold-500 text-white shadow-gold'
                          : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-gold-400 hover:text-gold-500'
                      )}
                    >
                      {p}
                    </button>
                  ))}

                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className={cn(
                      'px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150',
                      'border border-[var(--color-border)]',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400',
                      page === totalPages
                        ? 'opacity-40 cursor-not-allowed bg-[var(--color-surface)] text-[var(--color-text-muted)]'
                        : 'bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-gold-400 hover:text-gold-500'
                    )}
                  >
                    {t('news.pagination.next')}
                  </button>
                </nav>
              )}
            </>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center gap-5">
              <Search size={32} className="text-[var(--color-text-muted)]" aria-hidden="true" />
              <p className="text-[var(--color-text-muted)]">
                {news.items.length === 0 ? t('news.noNews') : t('news.noResults')}
              </p>
              {(query || activeCategory !== 'all') && (
                <button
                  onClick={() => { setQuery(''); setCategory('all'); setPage(1); }}
                  className="text-sm text-gold-500 hover:text-gold-600 font-medium transition-colors"
                >
                  {t('common.close')} ×
                </button>
              )}
            </div>
          )}
        </Container>
      </Section>
    </>
  );
}
