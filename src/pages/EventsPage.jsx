import { Calendar, MapPin, Clock, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from '@/hooks/useTranslation';
import { useSiteContent } from '@/contexts/SiteContentContext';
import { Section, Container, Card, CardBody, Badge, PageHeader, Button } from '@/components/ui';
import { formatDate } from '@/utils/formatDate';
import { cn } from '@/utils';

const fadeUp = {
  hidden:  { opacity: 0, y: 18 },
  visible: (d = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.45, delay: d, ease: 'easeOut' },
  }),
};

const STATUS_BADGE = {
  upcoming:  { variant: 'gold',    key: 'events.status.upcoming'  },
  ongoing:   { variant: 'green',   key: 'events.status.ongoing'   },
  past:      { variant: 'neutral', key: 'events.status.past'      },
  cancelled: { variant: 'red',     key: 'events.status.cancelled' },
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

function EventCard({ event, index, language, t }) {
  const title    = language === 'id' ? event.titleId       : (event.titleEn       || event.titleId);
  const desc     = language === 'id' ? event.descriptionId : (event.descriptionEn || event.descriptionId);
  const location = language === 'id' ? event.locationId    : (event.locationEn    || event.locationId);
  const time     = language === 'id' ? event.timeId        : (event.timeEn        || event.timeId);
  const altText  = (language === 'id' ? event.imageAltId   : event.imageAltEn)    || title;

  const { variant, key } = STATUS_BADGE[event.status] ?? STATUS_BADGE.upcoming;

  return (
    <motion.article
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-40px' }}
      custom={index * 0.1}
    >
      <Card hoverable className="h-full flex flex-col overflow-hidden">
        {event.image ? (
          <img
            src={event.image}
            alt={altText}
            className="w-full aspect-video object-cover"
            loading="lazy"
          />
        ) : (
          <ImagePlaceholder
            className="w-full aspect-video"
            label={t('common.photoPlaceholder')}
          />
        )}

        <CardBody className="flex flex-col gap-3 flex-1 p-5">
          <Badge variant={variant} className="w-fit">{t(key)}</Badge>

          <h3 className="text-base font-semibold text-[var(--color-text-primary)] leading-snug">
            {title}
          </h3>

          <p className="text-sm text-[var(--color-text-muted)] leading-relaxed line-clamp-3 flex-1">
            {desc}
          </p>

          <div className="space-y-2 pt-3 border-t border-[var(--color-border)] mt-auto">
            <div className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
              <Calendar size={13} className="text-gold-500 flex-shrink-0" aria-hidden="true" />
              <time dateTime={event.date}>{formatDate(event.date, language)}</time>
            </div>
            {time && (
              <div className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
                <Clock size={13} className="text-gold-500 flex-shrink-0" aria-hidden="true" />
                <span>{time}</span>
              </div>
            )}
            {location && (
              <div className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
                <MapPin size={13} className="text-gold-500 flex-shrink-0" aria-hidden="true" />
                <span>{location}</span>
              </div>
            )}
          </div>

          {event.registrationUrl && (event.status === 'upcoming' || event.status === 'ongoing') && (
            <Button
              as="a"
              href={event.registrationUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="primary"
              size="sm"
              className="mt-2 w-full"
            >
              {t('events.register')}
              <ExternalLink size={13} aria-hidden="true" />
            </Button>
          )}
        </CardBody>
      </Card>
    </motion.article>
  );
}

function SectionDivider({ title }) {
  return (
    <div className="flex items-center gap-4 mb-8">
      <div className="w-1 h-7 rounded-full bg-gold-500" aria-hidden="true" />
      <h2 className="text-xl font-bold text-[var(--color-text-primary)]">{title}</h2>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center gap-4 rounded-2xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)]">
      <Calendar size={28} className="text-[var(--color-text-muted)]" aria-hidden="true" />
      <p className="text-[var(--color-text-muted)] text-sm">{message}</p>
    </div>
  );
}

export default function EventsPage() {
  const { t, language } = useTranslation();
  const { events } = useSiteContent();

  const upcoming = events.items.filter((e) => e.status === 'upcoming' || e.status === 'ongoing');
  const past     = events.items.filter((e) => e.status === 'past' || e.status === 'cancelled');

  return (
    <>
      <PageHeader
        title={t('events.title')}
        subtitle={t('events.subtitle')}
      />

      <Section background="default">
        <Container>
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <SectionDivider title={t('events.upcoming')} />
          </motion.div>

          {upcoming.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
              {upcoming.map((event, i) => (
                <EventCard
                  key={event.id}
                  event={event}
                  index={i}
                  language={language}
                  t={t}
                />
              ))}
            </div>
          ) : (
            <div className="mb-16">
              <EmptyState message={t('events.noEvents')} />
            </div>
          )}

          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            <SectionDivider title={t('events.past')} />
          </motion.div>

          {past.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {past.map((event, i) => (
                <EventCard
                  key={event.id}
                  event={event}
                  index={i}
                  language={language}
                  t={t}
                />
              ))}
            </div>
          ) : (
            <EmptyState message={t('events.noPastEvents')} />
          )}
        </Container>
      </Section>
    </>
  );
}
