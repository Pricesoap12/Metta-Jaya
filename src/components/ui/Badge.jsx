import { cn } from '@/utils';

/**
 * Badge — small label for status, categories, or tags.
 *
 * @param {'gold' | 'neutral' | 'green' | 'red'} variant
 */
export function Badge({ children, variant = 'gold', className, ...props }) {
  const variants = {
    gold:    'bg-gold-100 text-gold-700 dark:bg-gold-900/30 dark:text-gold-400',
    neutral: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400',
    green:   'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    red:     'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
