import { useState, useCallback, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from '@/hooks/useTranslation';
import { useSiteContent } from '@/contexts/SiteContentContext';
import { Section, Container, PageHeader } from '@/components/ui';
import { cn } from '@/utils';

const fadeUp = {
  hidden:  { opacity: 0, y: 18 },
  visible: (d = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.4, delay: d, ease: 'easeOut' },
  }),
};

function ImagePlaceholder({ label, className }) {
  return (
    <div
      className={cn(
        'w-full h-full flex flex-col items-center justify-center gap-2',
        'bg-[var(--color-surface)] border border-dashed border-[var(--color-border)]',
        className
      )}
      role="img"
      aria-label={label}
    >
      <div className="w-8 h-8 rounded-xl bg-[var(--color-border)]" aria-hidden="true" />
      <p className="text-xs text-[var(--color-text-muted)] text-center px-2 leading-snug">
        {label}
      </p>
    </div>
  );
}

function Lightbox({ photos, current, onClose, onPrev, onNext, language, t }) {
  const safeIndex = Math.min(current, Math.max(0, photos.length - 1));
  const photo     = photos[safeIndex];
  const caption   = photo ? (language === 'id' ? photo.captionId : (photo.captionEn || photo.captionId)) : '';
  const alt       = photo ? ((language === 'id' ? photo.altId : photo.altEn) || caption) : '';

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape')     onClose();
      if (e.key === 'ArrowRight') onNext();
      if (e.key === 'ArrowLeft')  onPrev();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose, onNext, onPrev]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  if (!photo) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={caption}
    >
      <div
        className="absolute inset-0 bg-black/90 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-4xl mx-4 flex flex-col items-center">
        <button
          onClick={onClose}
          className={cn(
            'absolute -top-12 right-0',
            'w-10 h-10 rounded-full flex items-center justify-center',
            'bg-white/10 text-white hover:bg-white/25 transition-colors',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400'
          )}
          aria-label={t('gallery.close')}
        >
          <X size={20} aria-hidden="true" />
        </button>

        <AnimatePresence mode="wait">
          <motion.div
            key={photo.id}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className="w-full"
          >
            {photo.image ? (
              <img
                src={photo.image}
                alt={alt}
                className="w-full max-h-[70vh] object-contain rounded-2xl"
              />
            ) : (
              <div className="w-full aspect-video rounded-2xl bg-neutral-800 border border-white/10 flex flex-col items-center justify-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-neutral-700" aria-hidden="true" />
                <p className="text-white/50 text-sm">{t('common.photoPlaceholder')}</p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="w-full flex items-center justify-between mt-4 px-1">
          <p className="text-white/80 text-sm">{caption}</p>
          <span className="text-white/50 text-xs">
            {safeIndex + 1} / {photos.length}
          </span>
        </div>
      </div>

      {photos.length > 1 && (
        <>
          <button
            onClick={onPrev}
            className={cn(
              'absolute left-4 top-1/2 -translate-y-1/2 z-20',
              'w-11 h-11 rounded-full flex items-center justify-center',
              'bg-white/10 text-white hover:bg-white/25 transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400'
            )}
            aria-label={t('gallery.prev')}
          >
            <ChevronLeft size={22} aria-hidden="true" />
          </button>

          <button
            onClick={onNext}
            className={cn(
              'absolute right-4 top-1/2 -translate-y-1/2 z-20',
              'w-11 h-11 rounded-full flex items-center justify-center',
              'bg-white/10 text-white hover:bg-white/25 transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400'
            )}
            aria-label={t('gallery.next')}
          >
            <ChevronRight size={22} aria-hidden="true" />
          </button>
        </>
      )}
    </motion.div>
  );
}

export default function GalleryPage() {
  const { t, language } = useTranslation();
  const { gallery } = useSiteContent();

  const [activeCategory, setActiveCategory] = useState('all');
  const [lightboxIndex,  setLightboxIndex]  = useState(null);

  const filtered = activeCategory === 'all'
    ? gallery.items
    : gallery.items.filter((p) => p.category === activeCategory);

  const openLightbox  = useCallback((i) => setLightboxIndex(i), []);
  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const goNext = useCallback(() => {
    if (filtered.length === 0) return;
    setLightboxIndex((i) => ((i ?? 0) + 1) % filtered.length);
  }, [filtered.length]);

  const goPrev = useCallback(() => {
    if (filtered.length === 0) return;
    setLightboxIndex((i) => ((i ?? 0) - 1 + filtered.length) % filtered.length);
  }, [filtered.length]);

  return (
    <>
      <PageHeader
        title={t('gallery.title')}
        subtitle={t('gallery.subtitle')}
      />

      <Section background="default">
        <Container>
          <motion.div
            variants={fadeUp} initial="hidden"
            whileInView="visible" viewport={{ once: true }}
            className="flex flex-wrap gap-2 mb-10"
            role="group"
            aria-label="Gallery categories"
          >
            {gallery.categories.map((cat) => {
              const label    = language === 'id' ? cat.labelId : cat.labelEn;
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => { setActiveCategory(cat.id); setLightboxIndex(null); }}
                  aria-pressed={isActive}
                  className={cn(
                    'px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-150',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400',
                    isActive
                      ? 'bg-gold-500 text-white shadow-gold'
                      : 'bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-gold-400 hover:text-gold-500'
                  )}
                >
                  {label}
                </button>
              );
            })}
          </motion.div>

          {filtered.length > 0 ? (
            <motion.div
              layout
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3"
            >
              <AnimatePresence>
                {filtered.map((photo, i) => {
                  const caption = language === 'id' ? photo.captionId : (photo.captionEn || photo.captionId);
                  const alt     = (language === 'id' ? photo.altId : photo.altEn) || caption;

                  return (
                    <motion.button
                      key={photo.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.25, delay: i * 0.03 }}
                      onClick={() => openLightbox(i)}
                      className={cn(
                        'group relative overflow-hidden rounded-2xl',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2',
                        photo.aspect === 'portrait' ? 'row-span-2' : ''
                      )}
                      aria-label={`${t('gallery.zoom')}: ${caption}`}
                    >
                      <div className={cn(
                        'w-full overflow-hidden',
                        photo.aspect === 'portrait' ? 'aspect-[3/4]' : 'aspect-square'
                      )}>
                        {photo.image ? (
                          <img
                            src={photo.image}
                            alt={alt}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            loading="lazy"
                          />
                        ) : (
                          <ImagePlaceholder
                            label={caption}
                            className="rounded-2xl"
                          />
                        )}
                      </div>

                      <div className={cn(
                        'absolute inset-0 rounded-2xl',
                        'bg-black/0 group-hover:bg-black/40',
                        'transition-colors duration-300',
                        'flex items-center justify-center'
                      )}>
                        <ZoomIn
                          size={28}
                          className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 drop-shadow-lg"
                          aria-hidden="true"
                        />
                      </div>

                      <div className={cn(
                        'absolute bottom-0 left-0 right-0 rounded-b-2xl',
                        'bg-gradient-to-t from-black/70 to-transparent',
                        'p-3 pt-6',
                        'translate-y-full group-hover:translate-y-0',
                        'transition-transform duration-300'
                      )}>
                        <p className="text-white text-xs font-medium leading-snug">
                          {caption}
                        </p>
                      </div>
                    </motion.button>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center gap-4 rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)]">
              <div className="w-14 h-14 rounded-2xl bg-[var(--color-border)] flex items-center justify-center">
                <ZoomIn size={24} className="text-[var(--color-text-muted)]" aria-hidden="true" />
              </div>
              <p className="text-[var(--color-text-muted)]">{t('gallery.noPhotos')}</p>
            </div>
          )}
        </Container>
      </Section>

      <AnimatePresence>
        {lightboxIndex !== null && filtered.length > 0 && (
          <Lightbox
            photos={filtered}
            current={lightboxIndex}
            onClose={closeLightbox}
            onPrev={goPrev}
            onNext={goNext}
            language={language}
            t={t}
          />
        )}
      </AnimatePresence>
    </>
  );
}
