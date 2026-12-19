import { cn } from '@/utils';

/**
 * Button — reusable, accessible button component.
 *
 * Variants:  primary | secondary | ghost | outline
 * Sizes:     sm | md | lg
 *
 * Renders as a <button> by default. Pass `as="a"` or `as={Link}` for links.
 *
 * @example
 *   <Button variant="primary" size="lg" onClick={handleClick}>
 *     Kenali Kami
 *   </Button>
 *
 *   <Button as={Link} to="/about" variant="ghost">
 *     Tentang Kami
 *   </Button>
 */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  as: Component = 'button',
  className,
  disabled = false,
  ...props
}) {
  const base = [
    'inline-flex items-center justify-center gap-2',
    'font-medium rounded-xl',
    'transition-all duration-200',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2',
    'disabled:opacity-50 disabled:pointer-events-none',
    'select-none',
  ];

  const variants = {
    primary: [
      'bg-gold-500 text-white',
      'hover:bg-gold-600 active:bg-gold-700',
      'shadow-gold hover:shadow-gold-lg',
    ],
    secondary: [
      'bg-[var(--color-surface)] text-[var(--color-text-primary)]',
      'border border-[var(--color-border)]',
      'hover:bg-[var(--color-surface-raised)] hover:border-gold-400',
    ],
    ghost: [
      'text-[var(--color-text-secondary)]',
      'hover:bg-[var(--color-surface)] hover:text-[var(--color-text-primary)]',
    ],
    outline: [
      'border-2 border-gold-500 text-gold-500',
      'hover:bg-gold-500 hover:text-white',
    ],
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-7 py-3.5 text-base',
  };

  return (
    <Component
      className={cn(...base, variants[variant], sizes[size], className)}
      disabled={Component === 'button' ? disabled : undefined}
      aria-disabled={disabled ? true : undefined}
      {...props}
    >
      {children}
    </Component>
  );
}
