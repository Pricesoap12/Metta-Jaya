import { cn } from '@/utils';

/**
 * Card — a surface container with optional hover effect.
 *
 * @example
 *   <Card hoverable className="p-6">
 *     <CardHeader>...</CardHeader>
 *     <CardBody>...</CardBody>
 *   </Card>
 */
export function Card({ children, className, hoverable = false, ...props }) {
  return (
    <div
      className={cn(
        'rounded-2xl border bg-[var(--color-surface-raised)] border-[var(--color-border)]',
        'transition-all duration-200',
        hoverable && [
          'hover:shadow-medium hover:-translate-y-0.5',
          'cursor-pointer',
        ],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * CardHeader — top section of a Card, typically holds title/meta.
 */
export function CardHeader({ children, className, ...props }) {
  return (
    <div
      className={cn('px-6 pt-6 pb-4 border-b border-[var(--color-border)]', className)}
      {...props}
    >
      {children}
    </div>
  );
}

/**
 * CardBody — main content area of a Card.
 */
export function CardBody({ children, className, ...props }) {
  return (
    <div className={cn('px-6 py-5', className)} {...props}>
      {children}
    </div>
  );
}

/**
 * CardFooter — bottom section of a Card, typically holds actions.
 */
export function CardFooter({ children, className, ...props }) {
  return (
    <div
      className={cn('px-6 pb-6 pt-4 border-t border-[var(--color-border)]', className)}
      {...props}
    >
      {children}
    </div>
  );
}
