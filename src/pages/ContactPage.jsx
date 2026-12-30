import { useState } from 'react';
import { Mail, MapPin, ExternalLink, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTranslation } from '@/hooks/useTranslation';
import { useSiteContent } from '@/contexts/SiteContentContext';
import { Section, Container, Card, CardBody, PageHeader, Button } from '@/components/ui';
import { cn } from '@/utils';
import { SOCIAL_LINKS, CONTACT } from '@/config/site';

const fadeUp = {
  hidden:  { opacity: 0, y: 18 },
  visible: (d = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.45, delay: d, ease: 'easeOut' },
  }),
};

function SectionLabel({ label, className }) {
  return (
    <div className={cn('flex items-center gap-3 mb-6', className)}>
      <div className="w-1 h-6 rounded-full bg-gold-500" aria-hidden="true" />
      <h2 className="text-lg font-bold text-[var(--color-text-primary)]">{label}</h2>
    </div>
  );
}

const inputCls = cn(
  'w-full px-4 py-2.5 rounded-xl text-sm',
  'bg-[var(--color-background)] border border-[var(--color-border)]',
  'text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)]',
  'focus:outline-none focus:ring-2 focus:ring-gold-400 focus:border-transparent',
  'transition-all duration-150'
);

export default function ContactPage() {
  const { t } = useTranslation();
  const { messages } = useSiteContent();

  const [form, setForm]       = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [status, setStatus]   = useState(null); // { type: 'success' | 'error', text: string }

  const setField = (k) => (e) => {
    setForm((prev) => ({ ...prev, [k]: e.target.value }));
    if (status) setStatus(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.subject.trim() || !form.message.trim()) {
      setStatus({ type: 'error', text: t('contact.form.error') });
      return;
    }
    setSending(true);
    const res = await messages.submit(form);
    setSending(false);

    if (res.success) {
      setStatus({ type: 'success', text: t('contact.form.success') });
      setForm({ name: '', email: '', subject: '', message: '' });
    } else {
      setStatus({ type: 'error', text: res.message || t('contact.form.error') });
    }
  };

  return (
    <>
      <PageHeader title={t('contact.title')} subtitle={t('contact.subtitle')} />

      <Section background="default">
        <Container>
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
            {/* Left: Social + Email + Contact Form */}
            <div className="lg:col-span-3 space-y-10">
              <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
                <SectionLabel label={t('contact.social.title')} />
                <p className="text-sm text-[var(--color-text-secondary)] mb-6 leading-relaxed">
                  {t('contact.social.description')}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {SOCIAL_LINKS.map((social, i) => {
                    const Icon = social.icon;
                    return (
                      <motion.a
                        key={social.id}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        variants={fadeUp}
                        initial="hidden"
                        whileInView="visible"
                        viewport={{ once: true }}
                        custom={i * 0.08}
                        aria-label={`${social.label}: ${social.handle}`}
                        className={cn(
                          'group relative overflow-hidden rounded-2xl border p-5',
                          'flex flex-col items-center text-center gap-3',
                          'transition-all duration-200 hover:shadow-medium hover:-translate-y-0.5',
                          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400',
                          social.cardBg,
                          social.borderColor
                        )}
                      >
                        <div className={cn(
                          'w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br shadow-sm',
                          social.iconBg
                        )}>
                          <Icon size={22} className="text-white" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[var(--color-text-primary)]">{social.label}</p>
                          <p className={cn('text-xs font-medium mt-0.5', social.textColor)}>{social.handle}</p>
                        </div>
                        <ExternalLink
                          size={13}
                          aria-hidden="true"
                          className={cn(
                            'absolute top-3 right-3 opacity-0 group-hover:opacity-60 transition-opacity',
                            social.textColor
                          )}
                        />
                      </motion.a>
                    );
                  })}
                </div>
              </motion.div>

              <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={0.1}>
                <SectionLabel label={t('contact.email.title')} />
                <p className="text-sm text-[var(--color-text-secondary)] mb-5 leading-relaxed">
                  {t('contact.email.description')}
                </p>
                <Card>
                  <CardBody className="flex items-center gap-4 p-5">
                    <div className="w-11 h-11 rounded-xl bg-[var(--color-accent-subtle)] flex items-center justify-center flex-shrink-0">
                      <Mail size={20} className="text-gold-500" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs text-[var(--color-text-muted)] mb-0.5 uppercase tracking-wide font-medium">
                        Email
                      </p>
                      <a
                        href={`mailto:${CONTACT.email}`}
                        className="text-sm font-semibold text-[var(--color-text-primary)] hover:text-gold-500 transition-colors"
                      >
                        {CONTACT.email}
                      </a>
                    </div>
                  </CardBody>
                </Card>
              </motion.div>

              {/* Contact Form */}
              <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={0.15}>
                <SectionLabel label={t('contact.form.title')} />
                <p className="text-sm text-[var(--color-text-secondary)] mb-5 leading-relaxed">
                  {t('contact.form.description')}
                </p>

                <Card>
                  <CardBody className="p-6">
                    {status && (
                      <div
                        role="alert"
                        className={cn(
                          'flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm mb-5 border',
                          status.type === 'success'
                            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                            : 'bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400'
                        )}
                      >
                        {status.type === 'success'
                          ? <CheckCircle2 size={16} className="flex-shrink-0" />
                          : <AlertCircle size={16} className="flex-shrink-0" />
                        }
                        <span>{status.text}</span>
                      </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">
                            {t('contact.form.name')} *
                          </label>
                          <input
                            type="text"
                            required
                            value={form.name}
                            onChange={setField('name')}
                            placeholder={t('contact.form.namePlaceholder')}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">
                            {t('contact.form.email')} *
                          </label>
                          <input
                            type="email"
                            required
                            value={form.email}
                            onChange={setField('email')}
                            placeholder={t('contact.form.emailPlaceholder')}
                            className={inputCls}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">
                          {t('contact.form.subject')} *
                        </label>
                        <input
                          type="text"
                          required
                          value={form.subject}
                          onChange={setField('subject')}
                          placeholder={t('contact.form.subjectPlaceholder')}
                          className={inputCls}
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">
                          {t('contact.form.message')} *
                        </label>
                        <textarea
                          rows={4}
                          required
                          value={form.message}
                          onChange={setField('message')}
                          placeholder={t('contact.form.messagePlaceholder')}
                          className={cn(inputCls, 'resize-none')}
                        />
                      </div>

                      <Button type="submit" variant="primary" size="md" disabled={sending}>
                        <Send size={15} aria-hidden="true" />
                        {sending ? t('contact.form.sending') : t('contact.form.send')}
                      </Button>
                    </form>
                  </CardBody>
                </Card>
              </motion.div>
            </div>

            {/* Right: Location + Map */}
            <div className="lg:col-span-2 space-y-6">
              <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={0.15}>
                <SectionLabel label={t('contact.location.title')} />
                <p className="text-sm text-[var(--color-text-secondary)] mb-5 leading-relaxed">
                  {t('contact.location.description')}
                </p>

                <Card className="mb-5">
                  <CardBody className="flex items-start gap-4 p-5">
                    <div className="mt-0.5 w-10 h-10 rounded-xl bg-[var(--color-accent-subtle)] flex items-center justify-center flex-shrink-0">
                      <MapPin size={18} className="text-gold-500" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs text-[var(--color-text-muted)] mb-1 uppercase tracking-wide font-medium">
                        {t('contact.info.address')}
                      </p>
                      <p className="text-sm font-medium text-[var(--color-text-primary)] leading-relaxed">
                        {CONTACT.address}
                      </p>
                      <a
                        href={CONTACT.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 mt-2 text-xs text-gold-500 hover:text-gold-600 font-medium transition-colors"
                      >
                        Lihat di Google Maps
                        <ExternalLink size={11} aria-hidden="true" />
                      </a>
                    </div>
                  </CardBody>
                </Card>

                <div className="rounded-2xl overflow-hidden border border-[var(--color-border)]">
                  <iframe
                    title={`Lokasi ${CONTACT.locationName}`}
                    src={CONTACT.googleMapsEmbed}
                    width="100%"
                    height="280"
                    style={{ border: 0, display: 'block' }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}
