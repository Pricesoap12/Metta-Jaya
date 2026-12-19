import { cn } from '@/utils';

/**
 * Section — a semantic <section> wrapper with consistent vertical spacing.
 *
 * @param {'default' | 'alternate' | 'dark'} background
 *
 * @example
 *   <Section background="alternate">
 *     <Container>...</Container>
 *   </Section>
 */
export function Section({ children, className, background = 'default', id, ...props }) {
  const backgrounds = {
    default:   'bg-[var(--color-background)]',
    alternate: 'bg-[var(--color-surface)]',
    dark:      'bg-zinc-900 dark:bg-zinc-950',
  };

  return (
    <section
      id={id}
      className={cn('section-padding', backgrounds[background], className)}
      {...props}
    >
      {children}
    </section>
  );
}
