/**
 * cn — combine class names, filtering out falsy values.
 * A lightweight alternative to clsx/classnames.
 *
 * @param {...(string | undefined | null | false)} classes
 * @returns {string}
 *
 * @example
 *   cn('base-class', isActive && 'active', isDark && 'dark-variant')
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
