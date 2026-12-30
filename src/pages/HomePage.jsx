import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Quote, Calendar, MapPin,
  Flower2, Shirt, Heart, HandHeart, Users, Gift, BookOpen, ClipboardList,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from '@/hooks/useTranslation';
import { useSiteContent } from '@/contexts/SiteContentContext';
import { ORGANIZATION } from '@/config/site';
import { Button, Section, Container, Card, CardBody, Badge } from '@/components/ui';
import { HeroCarousel } from '@/components/HeroCarousel';
import { formatDate } from '@/utils/formatDate';
import { cn } from '@/utils';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.5, delay, ease: 'easeOut' },
  }),
};

const ACTIVITY_ICONS = {
  Flower2, Shirt, Heart, HandHeart, Users, Gift, BookOpen, ClipboardList,
};

const ACTIVITY_COLORS = {
  gold:    'bg-gold-100    text-gold-600    dark:bg-gold-900/30    dark:text-gold-400',
  amber:   'bg-amber-100   text-amber-600   dark:bg-amber-900/30   dark:text-amber-400',
  rose:    'bg-rose-100    text-rose-600    dark:bg-rose-900/30    dark:text-rose-400',
  emerald: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400',
  blue:    'bg-blue-100    text-blue-600    dark:bg-blue-900/30    dark:text-blue-400',
  purple:  'bg-purple-100  text-purple-600  dark:bg-purple-900/30  dark:text-purple-400',
  teal:    'bg-teal-100    text-teal-600    dark:bg-teal-900/30    dark:text-teal-400',
  orange:  'bg-orange-100  text-orange-600  dark:bg-orange-900/30  dark:text-orange-400',
};

function computeCountdown(dateStr) {
  if (!dateStr) return { days: '00', hours: '00', mins: '00', secs: '00' };
  let target;
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) {
    const [y, m, d] = dateStr.trim().split('-').map(Number);
    target = new Date(y, m - 1, d, 8, 0, 0).getTime();
  } else {
    target = new Date(dateStr).getTime();
  }
  const diff = Math.max(0, target - Date.now());
  const days  = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins  = Math.floor((diff / (1000 * 60)) % 60);
  const secs  = Math.floor((diff / 1000) % 60);
  const pad = (n) => String(n).padStart(2, '0');
  return { days: pad(days), hours: pad(hours), mins: pad(mins), secs: pad(secs) };
}

function EventCountdown({ date, language }) {
  const [timeLeft, setTimeLeft] = useState(() => computeCountdown(date));

  useEffect(() => {
    setTimeLeft(computeCountdown(date));
    const timer = setInterval(() => {
      setTimeLeft(computeCountdown(date));
    }, 1000);
    return () => clearInterval(timer);
  }, [date]);

  return (
    <div className="grid grid-cols-4 gap-2 mb-8">
      {[
        { label: language === 'id' ? 'Hari' : 'Days',   value: timeLeft.days  },
        { label: language === 'id' ? 'Jam' : 'Hours',   value: timeLeft.hours },
        { label: language === 'id' ? 'Menit' : 'Mins',  value: timeLeft.mins  },
        { label: language === 'id' ? 'Detik' : 'Secs',  value: timeLeft.secs  },
      ].map(({ label, value }) => (
        <div key={label} className="rounded-xl bg-[var(--color-background)] border border-[var(--color-border)] p-3 text-center">
          <p className="text-xl font-bold text-gradient-gold tabular-nums">{value}</p>
          <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{label}</p>
        </div>
      ))}
    </div>
  );
}

function SectionLabel({ badge, title, description, center = true }) {
  return (
    <div className={cn('mb-12', center && 'text-center max-w-2xl mx-auto')}>
      <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[var(--color-accent-subtle)] text-gold-600 dark:text-gold-400 text-xs font-semibold uppercase tracking-widest mb-4">
        <span className="w-1.5 h-1.5 rounded-full bg-gold-500" aria-hidden="true" />
        {badge}
      </span>
      <h2 className="text-3xl md:text-4xl font-bold text-[var(--color-text-primary)] mb-4 leading-tight">
        {title}
      </h2>
      {description && (
        <p className="text-[var(--color-text-secondary)] leading-relaxed">{description}</p>
      )}
    </div>
  );
}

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

export default function HomePage() {
  const { t, language } = useTranslation();
  const { activities, news, events, gallery } = useSiteContent();

  const upcomingEvent = events.items.find((e) => e.status === 'upcoming' || e.status === 'ongoing');
  const latestNews    = news.items.slice(0, 3);
  const previewPhotos = gallery.items.slice(0, 6);

  const getNewsCategoryLabel = (catId) => {
    const found = news.categories.find((c) => c.id === catId);
    if (found) return language === 'id' ? found.labelId : found.labelEn;
    return catId;
  };

  return (
    <>
      <HeroCarousel />

      {/* 2. WELCOME SECTION */}
      <Section background="default" aria-labelledby="welcome-heading">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
            <motion.div
              variants={fadeUp} initial="hidden"
              whileInView="visible" viewport={{ once: true }}
            >
              <div className="w-10 h-1 bg-gold-500 rounded-full mb-6" aria-hidden="true" />
              <h2
                id="welcome-heading"
                className="text-3xl md:text-4xl font-bold text-[var(--color-text-primary)] mb-5 leading-tight"
              >
                {t('home.welcome.title')}
              </h2>
              <p className="text-[var(--color-text-secondary)] leading-relaxed mb-8 text-lg">
                {t('home.welcome.description')}
              </p>

              <div className="grid grid-cols-3 gap-4">
                {[
                  { value: ORGANIZATION.foundedYear,       label: t('home.welcome.stat1Label') },
                  { value: ORGANIZATION.activeMembers,     label: t('home.welcome.stat2Label') },
                  { value: ORGANIZATION.activitiesPerYear, label: t('home.welcome.stat3Label') },
                ].map(({ value, label }) => (
                  <div
                    key={label}
                    className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-center"
                  >
                    <p className="text-2xl font-bold text-gradient-gold mb-1">{value}</p>
                    <p className="text-xs text-[var(--color-text-muted)] leading-tight">{label}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              variants={fadeUp} initial="hidden"
              whileInView="visible" viewport={{ once: true }}
              custom={0.15}
            >
              <div className="relative rounded-3xl bg-[var(--color-surface)] border border-[var(--color-border)] p-8 overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-gold-400 to-gold-500" aria-hidden="true" />
                <Quote size={36} className="text-gold-500/40 mb-4" aria-hidden="true" />

                <blockquote>
                  <p className="text-2xl font-bold text-[var(--color-text-primary)] italic mb-2">
                    &ldquo;{t('site.slogan')}&rdquo;
                  </p>
                  <p className="text-[var(--color-text-muted)] text-sm">
                    — {t('site.fullName')}
                  </p>
                </blockquote>

                <div className="mt-6 pt-5 border-t border-[var(--color-border)]">
                  <p className="text-sm text-[var(--color-text-secondary)] leading-relaxed">
                    {t('site.description')}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </Container>
      </Section>

      {/* 3. ABOUT PREVIEW */}
      <Section background="alternate" aria-labelledby="about-preview-heading">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
            <motion.div
              variants={fadeUp} initial="hidden"
              whileInView="visible" viewport={{ once: true }}
              className="order-2 lg:order-1"
            >
              <ImagePlaceholder
                className="w-full aspect-[4/3] rounded-3xl"
                label={t('common.photoPlaceholder')}
              />
            </motion.div>

            <motion.div
              variants={fadeUp} initial="hidden"
              whileInView="visible" viewport={{ once: true }}
              custom={0.1}
              className="order-1 lg:order-2"
            >
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[var(--color-accent-subtle)] text-gold-600 dark:text-gold-400 text-xs font-semibold uppercase tracking-widest mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-gold-500" aria-hidden="true" />
                {t('home.about.badge')}
              </span>

              <h2
                id="about-preview-heading"
                className="text-3xl md:text-4xl font-bold text-[var(--color-text-primary)] mb-5 leading-tight"
              >
                {t('home.about.title')}
              </h2>

              <p className="text-[var(--color-text-secondary)] leading-relaxed mb-8">
                {t('home.about.description')}
              </p>

              <div className="space-y-3 mb-8">
                {[
                  { label: t('about.vision.title'),  desc: t('about.vision.description')  },
                  { label: t('about.mission.title'), desc: t('about.mission.description') },
                ].map(({ label, desc }) => (
                  <div
                    key={label}
                    className="flex gap-3 p-4 rounded-xl bg-[var(--color-background)] border border-[var(--color-border)]"
                  >
                    <div className="w-1 rounded-full bg-gold-500 flex-shrink-0" aria-hidden="true" />
                    <div>
                      <p className="text-sm font-semibold text-[var(--color-text-primary)] mb-0.5">{label}</p>
                      <p className="text-xs text-[var(--color-text-muted)] leading-relaxed">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <Button as={Link} to="/about" variant="primary" size="md">
                {t('home.about.readMore')}
                <ArrowRight size={16} aria-hidden="true" />
              </Button>
            </motion.div>
          </div>
        </Container>
      </Section>

      {/* 4. ACTIVITIES SECTION */}
      <Section background="default" aria-labelledby="activities-heading">
        <Container>
          <motion.div
            variants={fadeUp} initial="hidden"
            whileInView="visible" viewport={{ once: true }}
          >
            <SectionLabel
              badge={t('home.activities.badge')}
              title={t('home.activities.title')}
              description={t('home.activities.description')}
            />
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {activities.items.map((activity, i) => {
              const Icon        = ACTIVITY_ICONS[activity.icon] ?? BookOpen;
              const colorClass  = ACTIVITY_COLORS[activity.color] ?? ACTIVITY_COLORS.gold;
              const label       = language === 'id' ? activity.labelId       : (activity.labelEn || activity.labelId);
              const description = language === 'id' ? activity.descriptionId : (activity.descriptionEn || activity.descriptionId);

              return (
                <motion.div
                  key={activity.id}
                  variants={fadeUp} initial="hidden"
                  whileInView="visible" viewport={{ once: true, margin: '-40px' }}
                  custom={i * 0.06}
                >
                  <Card hoverable className="h-full group">
                    <CardBody className="flex flex-col gap-3 p-5">
                      <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0', colorClass)}>
                        <Icon size={21} aria-hidden="true" />
                      </div>
                      <h3 className="text-sm font-semibold text-[var(--color-text-primary)] leading-snug">
                        {label}
                      </h3>
                      <p className="text-xs text-[var(--color-text-muted)] leading-relaxed flex-1">
                        {description}
                      </p>
                    </CardBody>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          <motion.div
            variants={fadeUp} initial="hidden"
            whileInView="visible" viewport={{ once: true }}
            className="text-center mt-10"
          >
            <Button as={Link} to="/events" variant="secondary" size="md">
              {t('home.activities.viewAll')}
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
          </motion.div>
        </Container>
      </Section>

      {/* 5. LATEST NEWS */}
      <Section background="alternate" aria-labelledby="news-heading">
        <Container>
          <motion.div
            variants={fadeUp} initial="hidden"
            whileInView="visible" viewport={{ once: true }}
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
              <SectionLabel
                badge={t('home.news.badge')}
                title={t('home.news.title')}
                description={t('home.news.description')}
                center={false}
              />
              <Button
                as={Link} to="/news"
                variant="ghost" size="sm"
                className="flex-shrink-0 self-start sm:self-auto"
              >
                {t('home.news.viewAll')}
                <ArrowRight size={14} aria-hidden="true" />
              </Button>
            </div>
          </motion.div>

          {latestNews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {latestNews.map((article, i) => {
                const title   = language === 'id' ? article.titleId   : (article.titleEn || article.titleId);
                const excerpt = language === 'id' ? article.excerptId : (article.excerptEn || article.excerptId);

                return (
                  <motion.div
                    key={article.id}
                    variants={fadeUp} initial="hidden"
                    whileInView="visible" viewport={{ once: true, margin: '-40px' }}
                    custom={i * 0.1}
                  >
                    <Card hoverable className="h-full flex flex-col overflow-hidden">
                      {article.image
                        ? <img src={article.image} alt={(language === 'id' ? article.imageAltId : article.imageAltEn) || title} className="w-full aspect-video object-cover" loading="lazy" />
                        : <ImagePlaceholder className="w-full aspect-video" label={t('common.photoPlaceholder')} />
                      }

                      <CardBody className="flex flex-col gap-3 flex-1 p-5">
                        <Badge variant="gold">
                          {getNewsCategoryLabel(article.category)}
                        </Badge>
                        <h3 className="text-base font-semibold text-[var(--color-text-primary)] leading-snug line-clamp-2">
                          {title}
                        </h3>
                        <p className="text-sm text-[var(--color-text-muted)] leading-relaxed line-clamp-3 flex-1">
                          {excerpt}
                        </p>
                        <div className="flex items-center justify-between pt-2 border-t border-[var(--color-border)]">
                          <time dateTime={article.date} className="text-xs text-[var(--color-text-muted)]">
                            {formatDate(article.date, language)}
                          </time>
                          <Link
                            to={`/news/${article.slug}`}
                            className="inline-flex items-center gap-1 text-xs text-gold-500 font-medium hover:text-gold-600 transition-colors"
                            aria-label={`${t('news.readMore')}: ${title}`}
                          >
                            {t('news.readMore')}
                            <ArrowRight size={12} aria-hidden="true" />
                          </Link>
                        </div>
                      </CardBody>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <p className="text-center text-[var(--color-text-muted)] py-12">
              {t('news.noNews')}
            </p>
          )}
        </Container>
      </Section>

      {/* 6. UPCOMING EVENT */}
      <Section background="default" aria-labelledby="upcoming-heading">
        <Container>
          <motion.div
            variants={fadeUp} initial="hidden"
            whileInView="visible" viewport={{ once: true }}
          >
            <SectionLabel
              badge={t('home.events.badge')}
              title={t('home.events.title')}
              description={t('home.events.description')}
            />
          </motion.div>

          {upcomingEvent ? (
            <motion.div
              variants={fadeUp} initial="hidden"
              whileInView="visible" viewport={{ once: true }}
              custom={0.1}
            >
              <div className="relative rounded-3xl overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)]">
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-gold-400 to-gold-500" aria-hidden="true" />

                <div className="grid grid-cols-1 lg:grid-cols-2">
                  <div className="order-2 lg:order-1">
                    {upcomingEvent.image
                      ? <img src={upcomingEvent.image} alt={(language === 'id' ? upcomingEvent.imageAltId : upcomingEvent.imageAltEn) || upcomingEvent.titleId} className="w-full h-64 lg:h-full object-cover" loading="lazy" />
                      : <ImagePlaceholder className="w-full h-64 lg:h-80" label={t('common.photoPlaceholder')} />
                    }
                  </div>

                  <div className="order-1 lg:order-2 p-8 lg:p-10 flex flex-col justify-center">
                    <Badge variant="gold" className="w-fit mb-4">
                      {t(`events.status.${upcomingEvent.status}`)}
                    </Badge>

                    <h3 className="text-2xl md:text-3xl font-bold text-[var(--color-text-primary)] mb-5 leading-snug">
                      {language === 'id' ? upcomingEvent.titleId : (upcomingEvent.titleEn || upcomingEvent.titleId)}
                    </h3>

                    <div className="space-y-3 mb-6">
                      <div className="flex items-center gap-3 text-sm text-[var(--color-text-secondary)]">
                        <Calendar size={16} className="text-gold-500 flex-shrink-0" aria-hidden="true" />
                        <time dateTime={upcomingEvent.date}>
                          {formatDate(upcomingEvent.date, language)}
                        </time>
                      </div>
                      {(upcomingEvent.locationId || upcomingEvent.locationEn) && (
                        <div className="flex items-center gap-3 text-sm text-[var(--color-text-secondary)]">
                          <MapPin size={16} className="text-gold-500 flex-shrink-0" aria-hidden="true" />
                          <span>{language === 'id' ? upcomingEvent.locationId : (upcomingEvent.locationEn || upcomingEvent.locationId)}</span>
                        </div>
                      )}
                    </div>

                    <EventCountdown date={upcomingEvent.date} language={language} />

                    <Button as={Link} to="/events" variant="primary" size="md" className="w-fit">
                      {t('home.events.learnMore')}
                      <ArrowRight size={16} aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <p className="text-center text-[var(--color-text-muted)] py-12">
              {t('home.events.noUpcoming')}
            </p>
          )}
        </Container>
      </Section>

      {/* 7. GALLERY PREVIEW */}
      <Section background="alternate" aria-labelledby="gallery-heading">
        <Container>
          <motion.div
            variants={fadeUp} initial="hidden"
            whileInView="visible" viewport={{ once: true }}
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
              <SectionLabel
                badge={t('home.gallery.badge')}
                title={t('home.gallery.title')}
                description={t('home.gallery.description')}
                center={false}
              />
              <Button
                as={Link} to="/gallery"
                variant="ghost" size="sm"
                className="flex-shrink-0 self-start sm:self-auto"
              >
                {t('home.gallery.viewAll')}
                <ArrowRight size={14} aria-hidden="true" />
              </Button>
            </div>
          </motion.div>

          {previewPhotos.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {previewPhotos.map((photo, i) => {
                const caption = language === 'id' ? photo.captionId : (photo.captionEn || photo.captionId);
                const alt     = (language === 'id' ? photo.altId : photo.altEn) || caption;
                return (
                  <motion.div
                    key={photo.id}
                    variants={fadeUp} initial="hidden"
                    whileInView="visible" viewport={{ once: true, margin: '-30px' }}
                    custom={i * 0.07}
                    className="group overflow-hidden rounded-2xl relative"
                  >
                    {photo.image ? (
                      <div className="relative overflow-hidden rounded-2xl aspect-square">
                        <img
                          src={photo.image} alt={alt}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300 flex items-end p-3">
                          <p className="text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300 leading-snug">
                            {caption}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <ImagePlaceholder
                        className="aspect-square w-full rounded-2xl"
                        label={caption}
                      />
                    )}
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <p className="text-center text-[var(--color-text-muted)] py-12">
              {t('gallery.noPhotos')}
            </p>
          )}
        </Container>
      </Section>

      {/* 8. JOIN PMVMJ CTA */}
      <Section background="default" aria-labelledby="join-heading">
        <Container size="narrow">
          <motion.div
            variants={fadeUp} initial="hidden"
            whileInView="visible" viewport={{ once: true }}
            className="relative rounded-3xl overflow-hidden"
          >
            <div
              className="absolute inset-0"
              style={{
                background: 'linear-gradient(135deg, #171717 0%, #1a1208 50%, #2d1f07 100%)',
              }}
              aria-hidden="true"
            />
            <div
              className="absolute -top-20 -right-20 w-64 h-64 rounded-full opacity-20 blur-3xl"
              style={{ background: 'radial-gradient(circle, #f59e0b, transparent 70%)' }}
              aria-hidden="true"
            />
            <div
              className="absolute -bottom-16 -left-16 w-48 h-48 rounded-full opacity-15 blur-3xl"
              style={{ background: 'radial-gradient(circle, #fbbf24, transparent 70%)' }}
              aria-hidden="true"
            />

            <div className="relative z-10 text-center px-8 py-16 md:py-20">
              <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold-500/15 border border-gold-500/30 text-gold-300 text-xs font-semibold uppercase tracking-widest mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-pulse" aria-hidden="true" />
                {t('home.join.badge')}
              </span>

              <h2
                id="join-heading"
                className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-5 leading-tight"
              >
                {t('home.join.title')}
              </h2>

              <p className="text-white/70 text-lg max-w-lg mx-auto mb-10 leading-relaxed">
                {t('home.join.description')}
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button as={Link} to="/contact" variant="primary" size="lg">
                  {t('home.join.cta')}
                  <ArrowRight size={18} aria-hidden="true" />
                </Button>
                <Button
                  as={Link} to="/about" size="lg"
                  className="bg-white/10 text-white border border-white/20 hover:bg-white/20 backdrop-blur-sm"
                >
                  {t('home.join.ctaSecondary')}
                </Button>
              </div>
            </div>
          </motion.div>
        </Container>
      </Section>
    </>
  );
}
