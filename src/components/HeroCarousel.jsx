import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation }  from '@/hooks/useTranslation';
import { useHeroContext }  from '@/contexts/HeroContext';
import { useSiteContent }  from '@/contexts/SiteContentContext';
import { Button }          from '@/components/ui';
import { cn }              from '@/utils';

const contentVariants = {
  enter:  { opacity: 0, y: 28 },
  center: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.25, 0.46, 0.45, 0.94] },
  },
  exit: {
    opacity: 0,
    y: -18,
    transition: { duration: 0.3, ease: 'easeIn' },
  },
};

function PlaceholderBg({ slide }) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(135deg, #0a0a0a 0%, #171717 40%, #1a1208 70%, #2d1f07 100%)',
        }}
      />
      <div
        className="absolute -top-32 -right-32 w-96 h-96 rounded-full opacity-20 blur-3xl"
        style={{ background: `radial-gradient(circle, ${slide?.accentFrom || '#f59e0b'}, transparent 70%)` }}
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full opacity-15 blur-3xl"
        style={{ background: `radial-gradient(circle, ${slide?.accentTo || '#fbbf24'}, transparent 70%)` }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, #f59e0b 1px, transparent 0)',
          backgroundSize: '40px 40px',
        }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to top, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.2) 50%, transparent 100%)',
        }}
        aria-hidden="true"
      />
    </div>
  );
}

function RealBg({ src, alt }) {
  return (
    <div className="absolute inset-0">
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover"
        loading="eager"
        decoding="async"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0.52) 0%, rgba(0,0,0,0.16) 22%, transparent 42%), linear-gradient(to right, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.35) 60%, rgba(0,0,0,0.2) 100%)',
        }}
        aria-hidden="true"
      />
    </div>
  );
}

export function HeroCarousel() {
  const { t, language } = useTranslation();
  const { setHeroBg }     = useHeroContext();
  const { hero }          = useSiteContent();

  const slides           = hero.slides;
  const autoplayInterval = hero.autoplayInterval || 5500;
  const total            = slides.length;

  const [current,  setCurrent]  = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef(null);

  const safeCurrent = total > 0 ? current % total : 0;

  const goTo = useCallback(
    (index) => {
      if (total <= 0) return;
      setCurrent(((index % total) + total) % total);
    },
    [total]
  );
  const next = useCallback(() => goTo(safeCurrent + 1), [goTo, safeCurrent]);
  const prev = useCallback(() => goTo(safeCurrent - 1), [goTo, safeCurrent]);

  const slide = total > 0 ? slides[safeCurrent] : null;

  useEffect(() => {
    setHeroBg(slide?.bg ?? null);
  }, [slide?.bg, setHeroBg]);

  useEffect(() => {
    if (isPaused || total <= 1) return;
    timerRef.current = setInterval(next, autoplayInterval);
    return () => clearInterval(timerRef.current);
  }, [isPaused, next, autoplayInterval, total]);

  useEffect(() => {
    if (total <= 1) return;
    const onKey = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft')  prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [next, prev, total]);

  if (!slide) {
    return (
      <section className="relative w-full overflow-hidden" style={{ minHeight: '100svh' }}>
        <PlaceholderBg slide={{ accentFrom: '#f59e0b', accentTo: '#fbbf24' }} />
      </section>
    );
  }

  const resolveText = (directId, directEn, key) => {
    const direct = language === 'id' ? directId : (directEn || directId);
    if (direct) return direct;
    return key ? t(key) : '';
  };

  const badgeText        = resolveText(slide.badgeId, slide.badgeEn, slide.badgeKey);
  const titleText        = resolveText(slide.titleId, slide.titleEn, slide.titleKey);
  const subtitleText     = resolveText(slide.subtitleId, slide.subtitleEn, slide.subtitleKey);
  const descriptionText  = resolveText(slide.descriptionId, slide.descriptionEn, slide.descriptionKey);
  const ctaText          = resolveText(slide.ctaId, slide.ctaEn, slide.ctaKey);
  const ctaSecondaryText = resolveText(slide.ctaSecondaryId, slide.ctaSecondaryEn, slide.ctaSecondaryKey);

  return (
    <section
      className="relative w-full overflow-hidden"
      style={{ minHeight: '100svh' }}
      aria-label="Hero carousel"
      aria-roledescription="carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      {slide.bg
        ? <RealBg src={slide.bg} alt={badgeText || titleText} />
        : <PlaceholderBg slide={slide} />
      }

      <div className="relative z-10 flex items-center min-h-screen px-5 sm:px-6 lg:px-8">
        <div className="w-full max-w-6xl mx-auto pt-20 pb-28">
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              variants={contentVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="max-w-2xl"
            >
              {badgeText && (
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-gold-300 text-sm font-medium mb-6">
                  <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-pulse" aria-hidden="true" />
                  {badgeText}
                </span>
              )}

              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-tight tracking-tight mb-3">
                {titleText}
              </h1>

              {subtitleText && (
                <h2
                  className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-tight tracking-tight mb-6"
                  style={{
                    background: `linear-gradient(135deg, ${slide.accentFrom || '#f59e0b'}, ${slide.accentTo || '#fbbf24'})`,
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  {subtitleText}
                </h2>
              )}

              {descriptionText && (
                <p className="text-lg text-white/75 max-w-lg leading-relaxed mb-10">
                  {descriptionText}
                </p>
              )}

              <div className="flex flex-col xs:flex-row gap-3">
                {ctaText && (
                  <Button
                    as={Link}
                    to={slide.ctaTo || '/about'}
                    variant="primary"
                    size="lg"
                    className="w-full xs:w-auto"
                  >
                    {ctaText}
                  </Button>
                )}
                {ctaSecondaryText && (
                  <Button
                    as={Link}
                    to={slide.ctaSecondaryTo || '/events'}
                    size="lg"
                    className={cn(
                      'w-full xs:w-auto',
                      'bg-white/10 text-white border border-white/25',
                      'hover:bg-white/20 backdrop-blur-sm',
                      'focus-visible:ring-white'
                    )}
                  >
                    {ctaSecondaryText}
                  </Button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {total > 1 && (
        <>
          <button
            onClick={prev}
            aria-label={t('home.hero.prevSlide')}
            className={cn(
              'absolute left-4 top-1/2 -translate-y-1/2 z-20 hidden sm:flex',
              'w-11 h-11 rounded-full items-center justify-center',
              'bg-white/10 backdrop-blur-sm border border-white/20 text-white',
              'hover:bg-white/25 transition-all duration-200',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400'
            )}
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>

          <button
            onClick={next}
            aria-label={t('home.hero.nextSlide')}
            className={cn(
              'absolute right-4 top-1/2 -translate-y-1/2 z-20 hidden sm:flex',
              'w-11 h-11 rounded-full items-center justify-center',
              'bg-white/10 backdrop-blur-sm border border-white/20 text-white',
              'hover:bg-white/25 transition-all duration-200',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400'
            )}
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>

          <div
            className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2"
            role="tablist"
            aria-label="Slide indicators"
          >
            {slides.map((s, i) => (
              <button
                key={s.id}
                role="tab"
                aria-selected={i === safeCurrent}
                aria-label={t('home.hero.goToSlide', { number: String(i + 1) })}
                onClick={() => goTo(i)}
                className={cn(
                  'rounded-full transition-all duration-300',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400',
                  i === safeCurrent
                    ? 'w-8 h-2.5 bg-gold-400'
                    : 'w-2.5 h-2.5 bg-white/40 hover:bg-white/70'
                )}
              />
            ))}
          </div>

          {!isPaused && (
            <div className="absolute bottom-0 left-0 right-0 z-20 h-0.5 bg-white/10">
              <motion.div
                key={`${safeCurrent}-progress`}
                className="h-full bg-gold-400"
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: autoplayInterval / 1000, ease: 'linear' }}
              />
            </div>
          )}
        </>
      )}
    </section>
  );
}
