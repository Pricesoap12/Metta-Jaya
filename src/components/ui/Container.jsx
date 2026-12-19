import { cn } from '@/utils';

/**
 * Container — centered content wrapper with responsive horizontal padding.
 * Max-width is 1280px. Use `size` to choose a narrower variant.
 *
 * @param {'default' | 'narrow' | 'wide'} size
 *
 * @example
 *   <Container size="narrow">
 *     <h1>Narrow content</h1>
 *   </Container>
 */
export function Container({ children, className, size = 'default', ...props }) {
  const sizes = {
    narrow:  'max-w-3xl',
    default: 'max-w-6xl',
    wide:    'max-w-7xl',
  };

  return (
    <div
      className={cn(
        'w-full mx-auto px-5 sm:px-6 lg:px-8',
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
