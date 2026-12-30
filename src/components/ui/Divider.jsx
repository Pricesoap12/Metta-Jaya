import { cn } from '@/utils';

/**
 * Divider — a horizontal rule with optional label in the center.
 *
 * @example
 *   <Divider />
 *   <Divider label="atau" />
 */
export function Divider({ label, className, ...props }) {
  if (label) {
    return (
      <div className={cn('flex items-center gap-4', className)} {...props}>
        <div className="flex-1 h-px bg-[var(--color-border)]" />
        <span className="text-sm text-[var(--color-text-muted)] whitespace-nowrap">
          {label}
        </span>
        <div className="flex-1 h-px bg-[var(--color-border)]" />
      </div>
    );
  }

  return (
    <hr
      className={cn('border-t border-[var(--color-border)]', className)}
      {...props}
    />
  );
}
