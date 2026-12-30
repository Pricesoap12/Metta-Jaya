import { Eye, Target, Clock, Heart, Smile, Scale, Sun, ArrowRight, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from '@/hooks/useTranslation';
import { useSiteContent } from '@/contexts/SiteContentContext';
import { Section, Container, Card, CardBody, PageHeader, Button } from '@/components/ui';
import { Link } from 'react-router-dom';
import { cn } from '@/utils';

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: (d = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.48, delay: d, ease: 'easeOut' },
  }),
};

const VALUES = [
  { icon: Heart, color: 'rose',    titleKey: 'about.values.metta.title',   descKey: 'about.values.metta.description'   },
  { icon: Smile, color: 'emerald', titleKey: 'about.values.karuna.title',  descKey: 'about.values.karuna.description'  },
  { icon: Sun,   color: 'amber',   titleKey: 'about.values.mudita.title',  descKey: 'about.values.mudita.description'  },
  { icon: Scale, color: 'blue',    titleKey: 'about.values.upekkha.title', descKey: 'about.values.upekkha.description' },
];

const VALUE_COLORS = {
  rose:    'bg-rose-100    text-rose-600    dark:bg-rose-900/30    dark:text-rose-400',
  emerald: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400',
  amber:   'bg-amber-100   text-amber-600   dark:bg-amber-900/30   dark:text-amber-400',
  blue:    'bg-blue-100    text-blue-600    dark:bg-blue-900/30    dark:text-blue-400',
};

function SectionBadge({ label }) {
  return (
    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[var(--color-accent-subtle)] text-gold-600 dark:text-gold-400 text-xs font-semibold uppercase tracking-widest mb-4">
      <span className="w-1.5 h-1.5 rounded-full bg-gold-500" aria-hidden="true" />
      {label}
    </span>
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
      <div className="text-center p-6">
        <div className="w-10 h-10 rounded-xl bg-[var(--color-border)] mx-auto mb-2" aria-hidden="true" />
        <p className="text-xs text-[var(--color-text-muted)]">{label}</p>
      </div>
    </div>
  );
}

export default function AboutPage() {
  const { t, tArray, language } = useTranslation();
  const { timeline } = useSiteContent();

  const missionItems = tArray('about.mission.items');

  return (
    <>
      <PageHeader
        title={t('about.title')}
        subtitle={t('about.subtitle')}
      />

      {/* HISTORY */}
      <Section background="default" aria-labelledby="history-heading">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
            <motion.div
              variants={fadeUp} initial="hidden"
              whileInView="visible" viewport={{ once: true }}
            >
              <SectionBadge label={t('about.history.badge')} />
              <h2
                id="history-heading"
                className="text-3xl md:text-4xl font-bold text-[var(--color-text-primary)] mb-6 leading-tight"
              >
                {t('about.history.title')}
              </h2>
              <div className="space-y-4">
                <p className="text-[var(--color-text-secondary)] leading-relaxed">
                  {t('about.history.description')}
                </p>
                <p className="text-[var(--color-text-secondary)] leading-relaxed">
                  {t('about.history.paragraph2')}
                </p>
              </div>
            </motion.div>

            <motion.div
              variants={fadeUp} initial="hidden"
              whileInView="visible" viewport={{ once: true }}
              custom={0.12}
            >
              <ImagePlaceholder
                className="w-full aspect-[4/3] rounded-3xl"
                label={t('common.photoPlaceholder')}
              />
            </motion.div>
          </div>
        </Container>
      </Section>

      {/* TIMELINE */}
      <Section background="alternate" aria-labelledby="timeline-heading">
        <Container>
          <motion.div
            variants={fadeUp} initial="hidden"
            whileInView="visible" viewport={{ once: true }}
            className="text-center max-w-xl mx-auto mb-14"
          >
            <SectionBadge label={t('about.timeline.badge')} />
            <h2
              id="timeline-heading"
              className="text-3xl md:text-4xl font-bold text-[var(--color-text-primary)] leading-tight"
            >
              {t('about.timeline.title')}
            </h2>
          </motion.div>

          {timeline.items.length > 0 ? (
            <div className="relative max-w-3xl mx-auto">
              <div
                className="absolute left-8 md:left-1/2 top-0 bottom-0 w-px bg-[var(--color-border)] md:-translate-x-1/2"
                aria-hidden="true"
              />

              <div className="space-y-8">
                {timeline.items.map((item, i) => {
                  const isEven = i % 2 === 0;
                  const year   = language === 'id' ? item.yearId  : (item.yearEn  || item.yearId);
                  const title  = language === 'id' ? item.titleId : (item.titleEn || item.titleId);
                  const desc   = language === 'id' ? item.descId  : (item.descEn  || item.descId);

                  return (
                    <motion.div
                      key={item.id ?? i}
                      variants={fadeUp} initial="hidden"
                      whileInView="visible" viewport={{ once: true, margin: '-40px' }}
                      custom={i * 0.1}
                      className={cn(
                        'relative flex items-start gap-6',
                        'md:gap-0',
                        isEven ? 'md:flex-row' : 'md:flex-row-reverse'
                      )}
                    >
                      <div className={cn(
                        'ml-16 md:ml-0 md:w-[calc(50%-2rem)]',
                        isEven ? 'md:pr-8 md:text-right' : 'md:pl-8'
                      )}>
                        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-raised)] p-5">
                          <span className="inline-block text-xs font-semibold text-gold-500 mb-2 uppercase tracking-wider">
                            {year}
                          </span>
                          <h3 className="text-base font-bold text-[var(--color-text-primary)] mb-2">
                            {title}
                          </h3>
                          <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
                            {desc}
                          </p>
                        </div>
                      </div>

                      <div className={cn(
                        'absolute left-[26px] md:left-1/2 md:-translate-x-1/2',
                        'top-5 w-5 h-5 rounded-full border-2 border-gold-500 bg-[var(--color-background)]',
                        'flex items-center justify-center flex-shrink-0 z-10'
                      )}>
                        <div className="w-2 h-2 rounded-full bg-gold-500" aria-hidden="true" />
                      </div>

                      <div className="hidden md:block md:w-[calc(50%-2rem)]" aria-hidden="true" />
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="max-w-lg mx-auto rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface-raised)] p-10 text-center">
              <Clock size={28} className="text-[var(--color-text-muted)] mx-auto mb-3" aria-hidden="true" />
              <p className="text-sm text-[var(--color-text-muted)]">{t('common.comingSoon')}</p>
            </div>
          )}
        </Container>
      </Section>

      {/* VISION & MISSION */}
      <Section background="default" aria-labelledby="vision-mission-heading">
        <Container>
          <motion.div
            variants={fadeUp} initial="hidden"
            whileInView="visible" viewport={{ once: true }}
            className="text-center max-w-xl mx-auto mb-14"
          >
            <SectionBadge label={t('about.vision.badge')} />
            <h2
              id="vision-mission-heading"
              className="text-3xl md:text-4xl font-bold text-[var(--color-text-primary)] leading-tight"
            >
              {t('about.vision.title')} &amp; {t('about.mission.title')}
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div
              variants={fadeUp} initial="hidden"
              whileInView="visible" viewport={{ once: true }}
            >
              <Card className="h-full overflow-hidden">
                <div className="h-1.5 bg-gradient-to-r from-gold-400 to-gold-500" aria-hidden="true" />
                <CardBody className="p-7">
                  <div className="w-12 h-12 rounded-xl bg-[var(--color-accent-subtle)] flex items-center justify-center mb-5">
                    <Eye size={24} className="text-gold-500" aria-hidden="true" />
                  </div>
                  <h3 className="text-xl font-bold text-[var(--color-text-primary)] mb-3">
                    {t('about.vision.title')}
                  </h3>
                  <p className="text-[var(--color-text-secondary)] leading-relaxed">
                    {t('about.vision.description')}
                  </p>
                </CardBody>
              </Card>
            </motion.div>

            <motion.div
              variants={fadeUp} initial="hidden"
              whileInView="visible" viewport={{ once: true }}
              custom={0.1}
            >
              <Card className="h-full overflow-hidden">
                <div className="h-1.5 bg-gradient-to-r from-gold-500 to-amber-400" aria-hidden="true" />
                <CardBody className="p-7">
                  <div className="w-12 h-12 rounded-xl bg-[var(--color-accent-subtle)] flex items-center justify-center mb-5">
                    <Target size={24} className="text-gold-500" aria-hidden="true" />
                  </div>
                  <h3 className="text-xl font-bold text-[var(--color-text-primary)] mb-4">
                    {t('about.mission.title')}
                  </h3>
                  <ul className="space-y-3" role="list">
                    {missionItems.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <CheckCircle2 size={16} className="text-gold-500 mt-0.5 flex-shrink-0" aria-hidden="true" />
                        <span className="text-sm text-[var(--color-text-secondary)] leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardBody>
              </Card>
            </motion.div>
          </div>
        </Container>
      </Section>

      {/* VALUES */}
      <Section background="alternate" aria-labelledby="values-heading">
        <Container>
          <motion.div
            variants={fadeUp} initial="hidden"
            whileInView="visible" viewport={{ once: true }}
            className="text-center max-w-xl mx-auto mb-14"
          >
            <SectionBadge label={t('about.values.badge')} />
            <h2
              id="values-heading"
              className="text-3xl md:text-4xl font-bold text-[var(--color-text-primary)] leading-tight"
            >
              {t('about.values.title')}
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUES.map(({ icon: Icon, color, titleKey, descKey }, i) => (
              <motion.div
                key={titleKey}
                variants={fadeUp} initial="hidden"
                whileInView="visible" viewport={{ once: true, margin: '-40px' }}
                custom={i * 0.08}
              >
                <Card className="h-full text-center">
                  <CardBody className="flex flex-col items-center gap-4 p-6">
                    <div className={cn('w-14 h-14 rounded-2xl flex items-center justify-center', VALUE_COLORS[color])}>
                      <Icon size={26} aria-hidden="true" />
                    </div>
                    <h3 className="text-base font-bold text-[var(--color-text-primary)] leading-snug">
                      {t(titleKey)}
                    </h3>
                    <p className="text-sm text-[var(--color-text-muted)] leading-relaxed flex-1">
                      {t(descKey)}
                    </p>
                  </CardBody>
                </Card>
              </motion.div>
            ))}
          </div>
        </Container>
      </Section>

      {/* ORGANIZATIONAL STRUCTURE */}
      <Section background="default" aria-labelledby="structure-heading">
        <Container size="narrow">
          <motion.div
            variants={fadeUp} initial="hidden"
            whileInView="visible" viewport={{ once: true }}
            className="text-center"
          >
            <SectionBadge label={t('about.structure.badge')} />
            <h2
              id="structure-heading"
              className="text-3xl font-bold text-[var(--color-text-primary)] mb-4"
            >
              {t('about.structure.title')}
            </h2>
            <p className="text-[var(--color-text-secondary)] mb-10">
              {t('about.structure.description')}
            </p>

            <div className="rounded-3xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-16 flex flex-col items-center gap-4">
              <Clock size={32} className="text-[var(--color-text-muted)]" aria-hidden="true" />
              <p className="text-[var(--color-text-muted)] font-medium">{t('common.comingSoon')}</p>
            </div>
          </motion.div>

          <motion.div
            variants={fadeUp} initial="hidden"
            whileInView="visible" viewport={{ once: true }}
            custom={0.1}
            className="flex justify-center mt-10"
          >
            <Button as={Link} to="/contact" variant="primary" size="md">
              {t('nav.contact')}
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
          </motion.div>
        </Container>
      </Section>
    </>
  );
}
